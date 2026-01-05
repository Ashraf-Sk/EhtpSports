import { useEffect } from 'react';
import { getSocket } from '../services/socket';

export const useSocket = (event: string, callback: (data: any) => void) => {
  useEffect(() => {
    const socket = getSocket();
    if (socket) {
      socket.on(event, callback);

      return () => {
        socket.off(event, callback);
      };
    }
  }, [event, callback]);
};

