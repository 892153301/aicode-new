#!/bin/bash

echo "🚀 启动聊天应用..."
echo ""

# 获取本机IP
IP=$(hostname -I | awk '{print $1}')

echo "📱 启动后将可通过以下地址访问："
echo "   本机: http://localhost:3000"
echo "   局域网: http://$IP:3000"
echo ""
echo "📲 手机扫码访问："
echo "   https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=http://$IP:3000"
echo ""

# 启动后端
cd server
echo "🖥️  启动后端服务 (端口: 3001)..."
node server.js &
SERVER_PID=$!

# 等待后端启动
sleep 2

# 启动前端
cd ../client
echo "🎨 启动前端服务 (端口: 3000)..."
npm run dev &
CLIENT_PID=$!

echo ""
echo "✅ 服务已启动！按 Ctrl+C 停止"
echo ""

# 捕获退出信号
trap "echo ''; echo '🛑 停止服务...'; kill $SERVER_PID $CLIENT_PID 2>/dev/null; exit" INT

wait
