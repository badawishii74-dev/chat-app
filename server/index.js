require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const db = require('./database');
const authRoutes = require('./routes/auth');
const chatController = require('./controllers/chatController');

const app = express();
const server = http.createServer(app);

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);

app.get('/api/messages', chatController.getMessages);

// Socket.io
const io = new Server(server, {
    cors: {
        origin: "*", // Allow all origins for LAN access (or restrict to frontend URL)
        methods: ["GET", "POST"]
    }
});

io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    socket.on('join_chat', (username) => {
        socket.username = username;
        io.emit('receive_message', {
            system: true,
            content: `${username} has joined the chat`
        });
    });

    socket.on('send_message', (data) => {
        const { sender_id, sender_username, content } = data;

        // Save to DB
        db.run('INSERT INTO messages (sender_id, sender_username, content) VALUES (?, ?, ?)',
            [sender_id, sender_username, content],
            function (err) {
                if (err) return console.error(err.message);

                const messageData = {
                    id: this.lastID,
                    sender_id,
                    sender_username,
                    content,
                    timestamp: new Date().toISOString()
                };

                // Broadcast to all
                io.emit('receive_message', messageData);
            }
        );
    });

    socket.on('disconnect', () => {
        console.log('User disconnected');
        if (socket.username) {
            io.emit('receive_message', {
                system: true,
                content: `${socket.username} has left the chat`
            });
        }
    });
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
});
