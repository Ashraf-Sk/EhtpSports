import { Server as SocketIOServer } from 'socket.io';

let io: SocketIOServer | null = null;

export class MessageService {
  static setSocketIO(server: SocketIOServer) {
    io = server;
  }

  static broadcastMessage(matchId: string, message: any) {
    if (io) {
      io.to(`match_${matchId}`).emit('new_message', message);
    }
  }
}

