// ─── WebSocket service — real-time outage updates ─────────────────────────
// When users in the same neighbourhood submit reports, everyone sees
// the map update instantly without polling.

import { io, Socket } from 'socket.io-client';

const WS_URL = process.env.EXPO_PUBLIC_WS_URL || 'wss://api.poweralert.ng';

class SocketService {
  private socket: Socket | null = null;
  private subscribedNeighbourhoods: Set<string> = new Set();

  connect(token: string) {
    if (this.socket?.connected) return;

    this.socket = io(WS_URL, {
      auth: { token },
      transports: ['websocket'],
      reconnectionAttempts: 5,
      reconnectionDelay: 2000,
    });

    this.socket.on('connect', () => {
      console.log('[Socket] Connected');
      // Re-subscribe to neighbourhoods after reconnect
      this.subscribedNeighbourhoods.forEach((id) => {
        this.socket?.emit('subscribe:neighbourhood', { neighbourhoodId: id });
      });
    });

    this.socket.on('disconnect', (reason) => {
      console.log('[Socket] Disconnected:', reason);
    });
  }

  disconnect() {
    this.socket?.disconnect();
    this.socket = null;
    this.subscribedNeighbourhoods.clear();
  }

  // Subscribe to live updates for a neighbourhood (called when map loads)
  subscribeToNeighbourhood(neighbourhoodId: string, callback: (update: any) => void) {
    if (!this.socket) return;
    this.subscribedNeighbourhoods.add(neighbourhoodId);
    this.socket.emit('subscribe:neighbourhood', { neighbourhoodId });
    this.socket.on(`neighbourhood:${neighbourhoodId}:update`, callback);
  }

  unsubscribeFromNeighbourhood(neighbourhoodId: string) {
    this.socket?.emit('unsubscribe:neighbourhood', { neighbourhoodId });
    this.socket?.off(`neighbourhood:${neighbourhoodId}:update`);
    this.subscribedNeighbourhoods.delete(neighbourhoodId);
  }

  // Emit a quick optimistic report so other users see it immediately
  emitQuickReport(payload: { neighbourhoodId: string; status: 'on' | 'off' }) {
    this.socket?.emit('report:quick', payload);
  }
}

export const socketService = new SocketService();
