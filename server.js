const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Раздаём статические файлы из папки public
app.use(express.static(path.join(__dirname, 'public')));

// Хранилище игроков
let players = {};

io.on('connection', (socket) => {
    console.log('Игрок подключился:', socket.id);

    // Когда игрок вводит имя
    socket.on('join', (name) => {
        // Ограничиваем длину имени
        const safeName = String(name).substring(0, 16) || 'Обезьяна';
        players[socket.id] = { 
            id: socket.id, 
            name: safeName, 
            x: 0, y: 1, z: 0,
            rotationY: 0
        };
        io.emit('playersUpdate', players); // Отправляем всем список
        console.log(`${safeName} зашёл в игру.`);
    });

    // Когда игрок движется
    socket.on('move', (data) => {
        if (players[socket.id]) {
            players[socket.id].x = data.x;
            players[socket.id].y = data.y;
            players[socket.id].z = data.z;
            players[socket.id].rotationY = data.rotationY;
            
            // Рассылаем всем, КРОМЕ отправителя
            socket.broadcast.emit('playerMoved', players[socket.id]);
        }
    });

    socket.on('disconnect', () => {
        console.log('Игрок отключился:', socket.id);
        delete players[socket.id];
        io.emit('playersUpdate', players); // Обновляем список у всех
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, '0.0.0.0', () => {
    console.log(`Сервер запущен на порту ${PORT}`);
});
