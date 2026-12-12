import { io, Socket } from 'socket.io-client';

const TOKEN_KEY = 'nazarlocal_token';

// ─── SocketService ────────────────────────────────────────────────────────────

class SocketService {
  private socket: Socket | null = null;

  /**
   * Establish a Socket.IO connection to the same origin.
   * Pass optional userId/location to subscribe immediately.
   */
  connect(userId?: string, lat?: number, lng?: number): Socket {
    if (this.socket?.connected) return this.socket;

    const token = localStorage.getItem(TOKEN_KEY);

    this.socket = io('/', {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    this.socket.on('connect', () => {
      console.log('[Socket] Connected:', this.socket?.id);
      // Auto-subscribe if location is provided
      if (lat !== undefined && lng !== undefined) {
        this.subscribe(lat, lng, userId);
      }
    });

    this.socket.on('disconnect', (reason) => {
      console.log('[Socket] Disconnected:', reason);
    });

    this.socket.on('connect_error', (err) => {
      console.warn('[Socket] Connection error:', err.message);
    });

    return this.socket;
  }

  /** Gracefully close the connection. */
  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  /**
   * Send the 'subscribe' event with a geographic bounding box so the server
   * can push relevant reports to this client.
   */
  subscribe(lat: number, lng: number, userId?: string, radius: number = 10): void {
    if (!this.socket?.connected) {
      console.warn('[Socket] subscribe() called before connection was established');
      return;
    }
    this.socket.emit('subscribe', { lat, lng, radius, userId });
  }

  /** Attach an event listener. */
  on(event: string, callback: (...args: unknown[]) => void): void {
    this.socket?.on(event, callback);
  }

  /** Remove an event listener (or all listeners for that event). */
  off(event: string, callback?: (...args: unknown[]) => void): void {
    if (callback) {
      this.socket?.off(event, callback);
    } else {
      this.socket?.removeAllListeners(event);
    }
  }

  /** Emit an event to the server. */
  emit(event: string, data?: unknown): void {
    if (!this.socket?.connected) {
      console.warn(`[Socket] emit('${event}') called while disconnected`);
      return;
    }
    this.socket.emit(event, data);
  }

  /** Returns true when the underlying socket is actively connected. */
  isConnected(): boolean {
    return this.socket?.connected ?? false;
  }

  /** Expose raw socket for advanced use-cases (read-only). */
  getSocket(): Socket | null {
    return this.socket;
  }
}

// Singleton instance shared across the app
export const socketService = new SocketService();

// Well-known server event names — import these in consumers for type safety
export const SOCKET_EVENTS = {
  NEW_REPORT: 'new_report',
  REPORT_UPDATED: 'report_updated',
  SUBSCRIBED: 'subscribed',
} as const;
