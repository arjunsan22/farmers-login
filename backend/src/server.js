require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');
const app = require('./app');
const connectDB = require('./config/db');
const Chat = require('./models/chatModel');
const User = require('./models/userModel');
const { USER_COOKIE_NAME, verifyToken } = require('./utils/jwt');

const PORT = process.env.PORT || 8080;

const server = http.createServer(app);

const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    credentials: true,
  },
});

const parseCookies = (cookieHeader = '') => {
  return cookieHeader.split(';').reduce((acc, part) => {
    const [k, ...v] = part.trim().split('=');
    if (k) acc[k] = decodeURIComponent(v.join('='));
    return acc;
  }, {});
};

io.use(async (socket, next) => {
  try {
    const cookies = parseCookies(socket.handshake.headers.cookie || '');
    const token = cookies[USER_COOKIE_NAME] || socket.handshake.auth?.token;
    if (!token) {
      return next(new Error('Unauthorized'));
    }
    const decoded = verifyToken(token);
    if (decoded.role !== 'user') {
      return next(new Error('Unauthorized'));
    }
    const user = await User.findById(decoded.id).select('firstname lastname userImage isBlocked isAdmin');
    if (!user || user.isBlocked || user.isAdmin) {
      return next(new Error('Unauthorized'));
    }
    socket.user = user;
    next();
  } catch {
    next(new Error('Unauthorized'));
  }
});

io.on('connection', (socket) => {
  socket.on('joinChat', async (chatId) => {
    try {
      const chat = await Chat.findById(chatId).select('buyer seller');
      if (!chat) return;
      const uid = socket.user._id.toString();
      if (chat.buyer.toString() !== uid && chat.seller.toString() !== uid) {
        return;
      }
      socket.join(chatId);
    } catch (err) {
      console.error('Socket joinChat error:', err.message);
    }
  });

  socket.on('sendMessage', async ({ chatId, text }) => {
    try {
      const trimmed = typeof text === 'string' ? text.trim() : '';
      if (!trimmed || !chatId) return;

      const chat = await Chat.findById(chatId);
      if (!chat) return;

      const uid = socket.user._id.toString();
      if (chat.buyer.toString() !== uid && chat.seller.toString() !== uid) {
        return;
      }

      chat.messages.push({ sender: socket.user._id, text: trimmed, sentAt: new Date() });
      await chat.save();

      const savedMsg = chat.messages[chat.messages.length - 1];
      io.to(chatId).emit('newMessage', {
        _id: savedMsg._id,
        chatId,
        sender: {
          _id: uid,
          firstname: socket.user.firstname,
          lastname: socket.user.lastname,
          userImage: socket.user.userImage || '',
        },
        text: savedMsg.text,
        sentAt: savedMsg.sentAt,
      });
    } catch (err) {
      console.error('Socket sendMessage error:', err.message);
    }
  });
});

app.set('io', io);

const startServer = async () => {
  try {
    await connectDB();
    server.listen(PORT, () => {
      console.log(`Farmers Login API running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();
