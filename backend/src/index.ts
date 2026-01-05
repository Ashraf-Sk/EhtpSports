import express, { Application } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import authRoutes from './routes/auth';
import matchRoutes from './routes/matches';
import userRoutes from './routes/users';
import fieldRoutes from './routes/fields';
import notificationRoutes from './routes/notifications';
import messageRoutes from './routes/messages';
import ratingRoutes from './routes/ratings';
import { errorHandler, notFound } from './middleware/errorHandler';
import { authenticate } from './middleware/auth';
import { NotificationService } from './services/notificationService';
import { MessageService } from './services/messageService';
import { MessageModel } from './models/Message';

dotenv.config();

const app: Application = express();
const httpServer = createServer(app);
const io = new SocketIOServer(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

// Initialize notification service with Socket.io
NotificationService.setSocketIO(io);
MessageService.setSocketIO(io);

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/matches', matchRoutes);
app.use('/api/users', userRoutes);
app.use('/api/fields', fieldRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/ratings', ratingRoutes);

// Socket.io connection handling
io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (token) {
    // In production, verify JWT token here
    next();
  } else {
    next();
  }
});

io.on('connection', (socket) => {
  const userId = socket.handshake.auth.userId;
  
  if (userId) {
    socket.join(`user_${userId}`);
  }

  // Join match room for chat
  socket.on('join_match', (matchId: string) => {
    socket.join(`match_${matchId}`);
  });

  // Leave match room
  socket.on('leave_match', (matchId: string) => {
    socket.leave(`match_${matchId}`);
  });

  // Handle new message (optional - API route handles messages, but Socket.io can be used for real-time)
  socket.on('send_message', async (data: { matchId: string; message: string; userId: string }) => {
    try {
      const message = await MessageModel.create({
        match_id: data.matchId,
        user_id: data.userId,
        message: data.message,
      });

      // Fetch message with user details
      const messages = await MessageModel.findByMatchId(data.matchId, 100);
      const fullMessage = messages.find(m => m.id === message.id);
      
      if (fullMessage) {
        // Broadcast to all users in the match room
        io.to(`match_${data.matchId}`).emit('new_message', fullMessage);
      }
    } catch (error) {
      console.error('Socket message error:', error);
      socket.emit('message_error', { error: 'Failed to send message' });
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected');
  });
});

// Error handling
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});

export { io };

