# 出游搭子 - 群聊记账工具

一款支持多人聊天、AA记账、投票、公告等功能的网页应用。

## 功能特性

- 💬 实时聊天（文字、图片、语音、定位）
- 💰 AA记账（发起、审批、自动分摊）
- 🗳️ 投票系统
- 📢 群公告
- 👥 成员管理
- 🔗 邀请链接加入

## 技术栈

- **前端**: Vue 3 + Tailwind CSS + Socket.io-client
- **后端**: Node.js + Express + Socket.io
- **数据库**: SQLite

## 快速开始

### 安装依赖
```bash
cd server && npm install
cd ../client && npm install
```

### 启动服务
```bash
# 启动后端
cd server && node server.js

# 启动前端
cd client && npm run dev
```

### 访问应用
- 本地: http://localhost:3000

## 外网访问

使用 ngrok 进行内网穿透：
```bash
ngrok http 3000
```

## 项目结构

```
chat-app/
├── server/          # 后端服务
│   ├── server.js    # 主服务
│   ├── database.js  # 数据库初始化
│   └── routes/      # API路由
├── client/          # 前端应用
│   ├── src/
│   │   ├── views/   # 页面组件
│   │   ├── stores/  # Pinia状态管理
│   │   └── ...
│   └── public/      # 静态资源
└── README.md
```

## License

MIT
