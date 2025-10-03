// server.js - 就这一个文件
const WebSocket = require('ws');
const server = new WebSocket.Server({ port: process.env.PORT || 3000 });

let players = [];

server.on('connection', (ws) => {
    console.log('新玩家连接');
    
    // 给新玩家分配ID
    const playerId = players.length;
    players.push(ws);
    
    // 告诉新玩家他的ID
    ws.send(JSON.stringify({ type: "assign_id", id: playerId }));
    
    // 如果已经有两个玩家，开始游戏
    if (players.length === 2) {
        broadcast({ type: "start_game" });
    }
    
    // 接收玩家消息
    ws.on('message', (data) => {
        const message = JSON.parse(data);
        // 把消息转发给另一个玩家
        forwardMessage(playerId, message);
    });
    
    // 玩家断开连接
    ws.on('close', () => {
        console.log('玩家断开连接');
        players = players.filter(p => p !== ws);
    });
});

// 广播给所有玩家
function broadcast(message) {
    players.forEach(player => {
        player.send(JSON.stringify(message));
    });
}

// 转发消息给另一个玩家
function forwardMessage(senderId, message) {
    const receiverId = 1 - senderId; // 0->1, 1->0
    if (players[receiverId]) {
        players[receiverId].send(JSON.stringify(message));
    }
}

console.log('游戏服务器启动成功！');