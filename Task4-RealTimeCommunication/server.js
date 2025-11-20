const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

// Serve static client files from ./public
app.use(express.static(path.join(__dirname,'public')));

io.on('connection', (socket) => {
  console.log('socket connected:', socket.id);

  socket.on('join-room', (roomId, userId) => {
    socket.join(roomId);
    socket.to(roomId).emit('user-joined', { socketId: socket.id, userId });
  });

  // signaling messages: offer/answer/ice
  socket.on('signal', ({to, from, data}) => {
    io.to(to).emit('signal', {from, data});
  });

  socket.on('disconnect', () => {
    console.log('socket disconnected:', socket.id);
    // broadcast disconnect to all rooms socket was in
    // (clients should handle cleanup)
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, ()=> console.log(`Server running on http://localhost:${PORT}`));
