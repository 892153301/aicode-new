const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const fs = require('fs');

const db = require('./database');
const uploadRoutes = require('./routes/upload');
const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" }
});

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// 确保上传目录存在
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// ============ 用户相关 API ============

// 注册
app.post('/api/auth/register', async (req, res) => {
  const { username, nickname, password } = req.body;
  
  if (!username || !nickname || !password) {
    return res.status(400).json({ error: '请填写完整信息' });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const userId = uuidv4();

  db.run(
    'INSERT INTO users (id, username, nickname, password) VALUES (?, ?, ?, ?)',
    [userId, username, nickname, hashedPassword],
    function(err) {
      if (err) {
        if (err.message.includes('UNIQUE constraint failed')) {
          return res.status(400).json({ error: '用户名已存在' });
        }
        return res.status(500).json({ error: '注册失败' });
      }
      res.json({ success: true, userId, nickname });
    }
  );
});

// 登录
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;

  db.get('SELECT * FROM users WHERE username = ?', [username], async (err, user) => {
    if (err || !user) {
      return res.status(401).json({ error: '用户名或密码错误' });
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return res.status(401).json({ error: '用户名或密码错误' });
    }

    res.json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        nickname: user.nickname,
        avatar: user.avatar
      }
    });
  });
});

// 获取当前用户信息
app.get('/api/user/:id', (req, res) => {
  db.get('SELECT id, username, nickname, avatar FROM users WHERE id = ?', [req.params.id], (err, user) => {
    if (err || !user) {
      return res.status(404).json({ error: '用户不存在' });
    }
    res.json(user);
  });
});

// ============ 群组相关 API ============

// 创建群组
app.post('/api/groups', (req, res) => {
  const { name, description, ownerId } = req.body;
  const groupId = uuidv4();
  const inviteCode = Math.random().toString(36).substring(2, 8).toUpperCase();

  db.serialize(() => {
    db.run(
      'INSERT INTO groups (id, name, description, owner_id, invite_code) VALUES (?, ?, ?, ?, ?)',
      [groupId, name, description || '', ownerId, inviteCode]
    );
    db.run(
      'INSERT INTO group_members (group_id, user_id, role) VALUES (?, ?, ?)',
      [groupId, ownerId, 'owner']
    );
  });

  res.json({ success: true, groupId, inviteCode });
});

// 获取群组列表
app.get('/api/groups/:userId', (req, res) => {
  const sql = `
    SELECT g.*, 
           (SELECT COUNT(*) FROM group_members WHERE group_id = g.id) as member_count
    FROM groups g
    JOIN group_members gm ON g.id = gm.group_id
    WHERE gm.user_id = ?
    ORDER BY g.created_at DESC
  `;
  db.all(sql, [req.params.userId], (err, groups) => {
    if (err) return res.status(500).json({ error: '获取失败' });
    res.json(groups);
  });
});

// 通过邀请码查询群组信息
app.get('/api/groups/invite/:inviteCode', (req, res) => {
  const sql = `
    SELECT g.id, g.name, g.description, u.nickname as owner_name,
           (SELECT COUNT(*) FROM group_members WHERE group_id = g.id) as member_count
    FROM groups g
    JOIN users u ON g.owner_id = u.id
    WHERE g.invite_code = ?
  `;
  db.get(sql, [req.params.inviteCode], (err, group) => {
    if (err || !group) {
      return res.status(404).json({ error: '邀请链接无效或已过期' });
    }
    res.json(group);
  });
});

// 通过邀请码加入群组
app.post('/api/groups/join', (req, res) => {
  const { inviteCode, userId } = req.body;

  db.get('SELECT * FROM groups WHERE invite_code = ?', [inviteCode], (err, group) => {
    if (err || !group) {
      return res.status(404).json({ error: '邀请码无效' });
    }

    db.get('SELECT * FROM group_members WHERE group_id = ? AND user_id = ?', [group.id, userId], (err, member) => {
      if (member) {
        return res.json({ success: true, groupId: group.id, groupName: group.name, alreadyMember: true });
      }

      db.run(
        'INSERT INTO group_members (group_id, user_id, role) VALUES (?, ?, ?)',
        [group.id, userId, 'member'],
        function(err) {
          if (err) return res.status(500).json({ error: '加入失败' });
          res.json({ success: true, groupId: group.id, groupName: group.name });
        }
      );
    });
  });
});

// 获取群成员
app.get('/api/groups/:groupId/members', (req, res) => {
  const sql = `
    SELECT u.id, u.nickname, u.avatar, gm.role, gm.joined_at
    FROM group_members gm
    JOIN users u ON gm.user_id = u.id
    WHERE gm.group_id = ?
  `;
  db.all(sql, [req.params.groupId], (err, members) => {
    if (err) return res.status(500).json({ error: '获取失败' });
    res.json(members);
  });
});

// 移除群成员
app.delete('/api/groups/:groupId/members/:userId', (req, res) => {
  const { operatorId } = req.body;
  const { groupId, userId } = req.params;

  db.get('SELECT * FROM groups WHERE id = ?', [groupId], (err, group) => {
    if (!group) return res.status(404).json({ error: '群组不存在' });
    if (group.owner_id !== operatorId) {
      return res.status(403).json({ error: '只有群主可以移除成员' });
    }
    if (group.owner_id === userId) {
      return res.status(400).json({ error: '不能移除群主' });
    }

    db.run(
      'DELETE FROM group_members WHERE group_id = ? AND user_id = ?',
      [groupId, userId],
      function(err) {
        if (err) return res.status(500).json({ error: '移除失败' });
        res.json({ success: true });
      }
    );
  });
});

// 获取群组详情
app.get('/api/groups/detail/:groupId', (req, res) => {
  const sql = `
    SELECT g.*, u.nickname as owner_name
    FROM groups g
    JOIN users u ON g.owner_id = u.id
    WHERE g.id = ?
  `;
  db.get(sql, [req.params.groupId], (err, group) => {
    if (err || !group) {
      return res.status(404).json({ error: '群组不存在' });
    }
    res.json(group);
  });
});

// ============ 消息相关 API ============

// 获取历史消息
app.get('/api/messages/:groupId', (req, res) => {
  const sql = `
    SELECT m.*, u.nickname as sender_name, u.avatar as sender_avatar
    FROM messages m
    JOIN users u ON m.sender_id = u.id
    WHERE m.group_id = ?
    ORDER BY m.created_at ASC
    LIMIT 100
  `;
  db.all(sql, [req.params.groupId], (err, messages) => {
    if (err) return res.status(500).json({ error: '获取失败' });
    
    // 解析JSON内容（定位等）
    const parsedMessages = messages.map(msg => {
      let parsedContent = msg.content;
      try {
        if (msg.type === 'location' || (typeof msg.content === 'string' && msg.content.startsWith('{'))) {
          parsedContent = JSON.parse(msg.content);
        }
      } catch (e) {
        parsedContent = msg.content;
      }
      return {
        ...msg,
        content: parsedContent
      };
    });
    
    res.json(parsedMessages);
  });
});

// ============ 文件上传 ============
app.use('/api/upload', uploadRoutes);

// ============ 公告相关 API ============

// 发布公告
app.post('/api/announcements', (req, res) => {
  const { groupId, title, content, createdBy } = req.body;
  const announcementId = uuidv4();

  db.run(
    'INSERT INTO announcements (id, group_id, title, content, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    [announcementId, groupId, title, content, createdBy, new Date().toISOString()],
    function(err) {
      if (err) return res.status(500).json({ error: '发布失败' });
      res.json({ success: true, announcementId });
    }
  );
});

// 获取公告列表
app.get('/api/announcements/:groupId', (req, res) => {
  const sql = `
    SELECT a.*, u.nickname as creator_name
    FROM announcements a
    JOIN users u ON a.created_by = u.id
    WHERE a.group_id = ?
    ORDER BY a.is_pinned DESC, a.created_at DESC
  `;
  db.all(sql, [req.params.groupId], (err, announcements) => {
    if (err) return res.status(500).json({ error: '获取失败' });
    res.json(announcements);
  });
});

// 置顶/取消置顶公告
app.post('/api/announcements/:id/pin', (req, res) => {
  const { isPinned, operatorId } = req.body;

  db.get('SELECT g.owner_id FROM announcements a JOIN groups g ON a.group_id = g.id WHERE a.id = ?', [req.params.id], (err, result) => {
    if (!result || result.owner_id !== operatorId) {
      return res.status(403).json({ error: '只有群主可以操作' });
    }

    db.run('UPDATE announcements SET is_pinned = ? WHERE id = ?', [isPinned ? 1 : 0, req.params.id], function(err) {
      if (err) return res.status(500).json({ error: '操作失败' });
      res.json({ success: true });
    });
  });
});

// 修改公告
app.put('/api/announcements/:id', (req, res) => {
  const { title, content, operatorId } = req.body;

  db.get('SELECT g.owner_id FROM announcements a JOIN groups g ON a.group_id = g.id WHERE a.id = ?', [req.params.id], (err, result) => {
    if (!result || result.owner_id !== operatorId) {
      return res.status(403).json({ error: '只有群主可以修改' });
    }

    db.run('UPDATE announcements SET title = ?, content = ? WHERE id = ?', [title, content, req.params.id], function(err) {
      if (err) return res.status(500).json({ error: '修改失败' });
      res.json({ success: true });
    });
  });
});

// ============ 投票相关 API ============

// 发起投票
app.post('/api/polls', (req, res) => {
  const { groupId, question, options, isMultiple, endTime, createdBy } = req.body;
  const pollId = uuidv4();

  db.serialize(() => {
    db.run(
      'INSERT INTO polls (id, group_id, question, is_multiple, end_time, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [pollId, groupId, question, isMultiple ? 1 : 0, endTime, createdBy, new Date().toISOString()]
    );

    const stmt = db.prepare('INSERT INTO poll_options (id, poll_id, option_text) VALUES (?, ?, ?)');
    options.forEach(option => {
      stmt.run(uuidv4(), pollId, option);
    });
    stmt.finalize();
  });

  res.json({ success: true, pollId });
});

// 获取投票列表
app.get('/api/polls/:groupId', (req, res) => {
  const sql = `
    SELECT p.*, u.nickname as creator_name,
           CASE WHEN p.end_time < datetime('now') THEN 1 ELSE 0 END as is_ended
    FROM polls p
    JOIN users u ON p.created_by = u.id
    WHERE p.group_id = ?
    ORDER BY p.created_at DESC
  `;
  db.all(sql, [req.params.groupId], (err, polls) => {
    if (err) return res.status(500).json({ error: '获取失败' });
    res.json(polls);
  });
});

// 获取投票详情（含选项和统计）
app.get('/api/polls/detail/:pollId', (req, res) => {
  db.get('SELECT * FROM polls WHERE id = ?', [req.params.pollId], (err, poll) => {
    if (err || !poll) return res.status(404).json({ error: '投票不存在' });

    db.all(
      `SELECT po.*, COUNT(pv.id) as vote_count
       FROM poll_options po
       LEFT JOIN poll_votes pv ON po.id = pv.option_id
       WHERE po.poll_id = ?
       GROUP BY po.id`,
      [req.params.pollId],
      (err, options) => {
        if (err) return res.status(500).json({ error: '获取失败' });
        
        // 计算总票数
        const totalVotes = options.reduce((sum, opt) => sum + opt.vote_count, 0);
        
        res.json({
          ...poll,
          options: options.map(opt => ({
            ...opt,
            percentage: totalVotes > 0 ? Math.round((opt.vote_count / totalVotes) * 100) : 0
          })),
          totalVotes
        });
      }
    );
  });
});

// 参与投票
app.post('/api/polls/:pollId/vote', (req, res) => {
  const { optionIds, userId } = req.body;
  const pollId = req.params.pollId;

  db.get('SELECT * FROM polls WHERE id = ?', [pollId], (err, poll) => {
    if (!poll) return res.status(404).json({ error: '投票不存在' });
    if (poll.end_time && new Date(poll.end_time) < new Date()) {
      return res.status(400).json({ error: '投票已结束' });
    }

    // 检查是否已投票
    db.get('SELECT * FROM poll_votes WHERE poll_id = ? AND user_id = ?', [pollId, userId], (err, existing) => {
      if (existing) {
        return res.status(400).json({ error: '您已经投过票了' });
      }

      const stmt = db.prepare('INSERT INTO poll_votes (id, poll_id, option_id, user_id) VALUES (?, ?, ?, ?)');
      optionIds.forEach(optionId => {
        stmt.run(uuidv4(), pollId, optionId, userId);
      });
      stmt.finalize();

      res.json({ success: true });
    });
  });
});

// ============ 记账相关 API ============

// 发起记账
app.post('/api/bills', (req, res) => {
  const { groupId, title, amount, paidBy, splitType, participants, remark, createdBy } = req.body;
  const billId = uuidv4();

  db.serialize(() => {
    db.run(
      `INSERT INTO bills (id, group_id, title, amount, paid_by, split_type, created_by, remark) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [billId, groupId, title, amount, paidBy, splitType, createdBy, remark || '']
    );

    // 计算分摊金额
    let splitAmount = amount;
    if (splitType === 'equal') {
      splitAmount = amount / participants.length;
    }

    const stmt = db.prepare('INSERT INTO bill_splits (bill_id, user_id, amount) VALUES (?, ?, ?)');
    participants.forEach(userId => {
      stmt.run(billId, userId, splitAmount);
    });
    stmt.finalize();
  });

  res.json({ success: true, billId });
});

// 获取记账列表
app.get('/api/bills/:groupId', (req, res) => {
  const sql = `
    SELECT b.*, 
           u1.nickname as creator_name,
           u2.nickname as payer_name,
           u3.nickname as approver_name
    FROM bills b
    JOIN users u1 ON b.created_by = u1.id
    JOIN users u2 ON b.paid_by = u2.id
    LEFT JOIN users u3 ON b.approved_by = u3.id
    WHERE b.group_id = ?
    ORDER BY b.created_at DESC
  `;
  db.all(sql, [req.params.groupId], (err, bills) => {
    if (err) return res.status(500).json({ error: '获取失败' });
    res.json(bills);
  });
});

// 获取记账详情（含分摊明细）
app.get('/api/bills/detail/:billId', (req, res) => {
  const sql = `
    SELECT b.*, 
           u1.nickname as creator_name,
           u2.nickname as payer_name
    FROM bills b
    JOIN users u1 ON b.created_by = u1.id
    JOIN users u2 ON b.paid_by = u2.id
    WHERE b.id = ?
  `;
  db.get(sql, [req.params.billId], (err, bill) => {
    if (err || !bill) {
      return res.status(404).json({ error: '记账不存在' });
    }

    db.all(
      `SELECT bs.*, u.nickname 
       FROM bill_splits bs 
       JOIN users u ON bs.user_id = u.id 
       WHERE bs.bill_id = ?`,
      [req.params.billId],
      (err, splits) => {
        if (err) return res.status(500).json({ error: '获取失败' });
        res.json({ ...bill, splits });
      }
    );
  });
});

// 审批记账
app.post('/api/bills/:billId/approve', (req, res) => {
  const { action, operatorId, reason } = req.body;
  const billId = req.params.billId;

  db.get('SELECT * FROM bills WHERE id = ?', [billId], (err, bill) => {
    if (err || !bill) {
      return res.status(404).json({ error: '记账不存在' });
    }

    if (bill.status !== 'pending') {
      return res.status(400).json({ error: '该记账已处理' });
    }

    db.get('SELECT * FROM groups WHERE id = ?', [bill.group_id], (err, group) => {
      if (group.owner_id !== operatorId) {
        return res.status(403).json({ error: '只有群主可以审批' });
      }

      const status = action === 'approve' ? 'approved' : 'rejected';
      db.run(
        `UPDATE bills SET status = ?, approved_by = ?, approved_at = ?, reject_reason = ? WHERE id = ?`,
        [status, operatorId, new Date().toISOString(), reason || '', billId],
        function(err) {
          if (err) return res.status(500).json({ error: '审批失败' });
          res.json({ success: true, status });
        }
      );
    });
  });
});

// 获取待审批记账列表
app.get('/api/bills/pending/:groupId', (req, res) => {
  const sql = `
    SELECT b.*, u.nickname as creator_name
    FROM bills b
    JOIN users u ON b.created_by = u.id
    WHERE b.group_id = ? AND b.status = 'pending'
    ORDER BY b.created_at DESC
  `;
  db.all(sql, [req.params.groupId], (err, bills) => {
    if (err) return res.status(500).json({ error: '获取失败' });
    res.json(bills);
  });
});

// 撤销记账（仅限发起人且状态为pending）
app.delete('/api/bills/:billId', (req, res) => {
  const { userId } = req.body;
  
  db.get('SELECT * FROM bills WHERE id = ?', [req.params.billId], (err, bill) => {
    if (err || !bill) {
      return res.status(404).json({ error: '记账不存在' });
    }
    
    if (bill.created_by !== userId) {
      return res.status(403).json({ error: '只有发起人可撤销' });
    }
    
    if (bill.status !== 'pending') {
      return res.status(400).json({ error: '只能撤销待审批的记账' });
    }
    
    db.serialize(() => {
      db.run('DELETE FROM bill_splits WHERE bill_id = ?', [req.params.billId]);
      db.run('DELETE FROM bills WHERE id = ?', [req.params.billId], function(err) {
        if (err) return res.status(500).json({ error: '撤销失败' });
        res.json({ success: true });
      });
    });
  });
});

// 清空群账本（仅群主可操作）
app.delete('/api/bills/clear/:groupId', (req, res) => {
  const { userId } = req.body;
  
  db.get('SELECT * FROM groups WHERE id = ?', [req.params.groupId], (err, group) => {
    if (err || !group) {
      return res.status(404).json({ error: '群组不存在' });
    }
    
    if (group.owner_id !== userId) {
      return res.status(403).json({ error: '只有群主可清空账本' });
    }
    
    db.serialize(() => {
      // 先删除所有分摊记录
      db.run('DELETE FROM bill_splits WHERE bill_id IN (SELECT id FROM bills WHERE group_id = ?)', [req.params.groupId]);
      // 再删除所有记账
      db.run('DELETE FROM bills WHERE group_id = ?', [req.params.groupId], function(err) {
        if (err) return res.status(500).json({ error: '清空失败' });
        res.json({ success: true, deletedCount: this.changes });
      });
    });
  });
});

// 获取用户欠款统计
app.get('/api/bills/stats/:groupId/:userId', (req, res) => {
  const { groupId, userId } = req.params;
  
  // 我应付的
  const oweSql = `
    SELECT SUM(bs.amount) as total
    FROM bill_splits bs
    JOIN bills b ON bs.bill_id = b.id
    WHERE b.group_id = ? AND bs.user_id = ? AND b.status = 'approved' AND b.paid_by != ?
  `;
  
  // 我应收的
  const owedSql = `
    SELECT SUM(bs.amount) as total
    FROM bill_splits bs
    JOIN bills b ON bs.bill_id = b.id
    WHERE b.group_id = ? AND b.paid_by = ? AND b.status = 'approved' AND bs.user_id != ?
  `;

  db.get(oweSql, [groupId, userId, userId], (err, owe) => {
    db.get(owedSql, [groupId, userId, userId], (err, owed) => {
      res.json({
        owe: owe.total || 0,
        owed: owed.total || 0,
        net: (owed.total || 0) - (owe.total || 0)
      });
    });
  });
});

// ============ Socket.io 实时通信 ============

const onlineUsers = new Map();

io.on('connection', (socket) => {
  console.log('用户连接:', socket.id);

  // 加入群组房间
  socket.on('join_group', (groupId) => {
    socket.join(groupId);
    console.log(`用户 ${socket.id} 加入群组 ${groupId}`);
  });

  // 离开群组
  socket.on('leave_group', (groupId) => {
    socket.leave(groupId);
    console.log(`用户 ${socket.id} 离开群组 ${groupId}`);
  });

  // 发送消息
  socket.on('send_message', (data, callback) => {
    const { groupId, senderId, content, type = 'text', duration } = data;
    const messageId = uuidv4();
    const createdAt = new Date().toISOString();
    
    // 对于对象类型的内容（定位等），需要JSON序列化存储
    let contentToStore = content;
    if (typeof content === 'object') {
      contentToStore = JSON.stringify(content);
    }

    // 先查询用户信息
    db.get('SELECT nickname, avatar FROM users WHERE id = ?', [senderId], (err, user) => {
      if (err || !user) {
        console.error('获取用户信息失败:', err);
        if (callback) callback({ success: false, error: '发送失败' });
        return;
      }

      // 简化插入，不强制使用duration字段
      const sql = `INSERT INTO messages (id, group_id, sender_id, type, content, created_at) 
                   VALUES (?, ?, ?, ?, ?, ?)`;
      
      db.run(sql, [messageId, groupId, senderId, type, contentToStore, createdAt], function(err) {
        if (err) {
          console.error('消息保存失败:', err);
          if (callback) callback({ success: false, error: '发送失败' });
          return;
        }

        let parsedContent = contentToStore;
        // 尝试解析JSON内容
        try {
          if (type === 'location' || (typeof contentToStore === 'string' && contentToStore.startsWith('{'))) {
            parsedContent = JSON.parse(contentToStore);
          }
        } catch (e) {
          parsedContent = contentToStore;
        }
        
        const message = {
          id: messageId,
          group_id: groupId,
          sender_id: senderId,
          sender_name: user.nickname,
          sender_avatar: user.avatar,
          type,
          content: parsedContent,
          duration: duration || null,
          created_at: createdAt
        };

        io.to(groupId).emit('new_message', message);
        
        // 回调通知发送成功
        if (callback) callback({ success: true, messageId });
      });
    });
  });

  // 用户上线
  socket.on('user_online', (userId) => {
    onlineUsers.set(userId, socket.id);
    socket.userId = userId;
  });

  // 断开连接
  socket.on('disconnect', () => {
    if (socket.userId) {
      onlineUsers.delete(socket.userId);
    }
    console.log('用户断开:', socket.id);
  });
});

// 启动服务器
const PORT = process.env.PORT || 3001;
const HOST = '0.0.0.0';
server.listen(PORT, HOST, () => {
  console.log(`🚀 服务器运行在 http://${HOST}:${PORT}`);
  console.log(`📱 本地访问: http://localhost:${PORT}`);
  console.log(`🌐 局域网访问: http://0.0.0.0:${PORT}`);
});
