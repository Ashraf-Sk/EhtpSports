import { NotificationModel } from '../models/Notification';
import { Server as SocketIOServer } from 'socket.io';

let io: SocketIOServer | null = null;

export class NotificationService {
  static setSocketIO(server: SocketIOServer) {
    io = server;
  }

  static async createNotification(userId: string, type: string, message: string, matchId?: string) {
    const notification = await NotificationModel.create({
      user_id: userId,
      match_id: matchId,
      type,
      message,
    });

    // Emit real-time notification
    if (io) {
      io.to(`user_${userId}`).emit('notification', notification);
    }

    return notification;
  }

  static async createMultipleNotifications(notifications: Array<{
    user_id: string;
    type: string;
    message: string;
    match_id?: string;
  }>) {
    const created = await NotificationModel.createMultiple(notifications);

    // Emit real-time notifications
    if (io) {
      notifications.forEach((notif, index) => {
        io?.to(`user_${notif.user_id}`).emit('notification', created[index]);
      });
    }

    return created;
  }
}

