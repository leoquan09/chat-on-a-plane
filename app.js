const express = require('express');
const http = require('http');
const { userInfo } = require('os');
const path = require('path');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;

let takenNames = [];

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
  res.render('index');
});

app.get('/check', (req, res) => {
  const username = req.query.username;

  if (!username) {
    return res.sendStatus(400);
  }

  if (!takenNames.includes(username)) {
    takenNames.push(username);
    res.sendStatus(200);
  } else {
    res.sendStatus(400);
  }
});


io.on('connection', (socket) => {
  socket.join('room 1');
  console.log(`User connected: ${socket.id}`);

  socket.on('room_change', (data) => {
    socket.leave(`room ${data.prevroom}`)
    socket.join(`room ${data.newroom}`);
  });

  socket.on('client_message', (data) => {
    console.log('Received:', data.room, data.msg);
    socket.to(`room ${data.room}`).emit('server_message', { id: socket.id, msg: data.msg, username: data.username });
  });

  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.id}`);
  });
});

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
