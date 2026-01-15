type Subscriber = (data: unknown) => void;

class SocketClient {
  private socket: WebSocket | null = null;
  private url: string;
  private subscribers: Set<Subscriber> = new Set();
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private isConnected: boolean = false;
  private messageQueue: string[] = [];

  constructor() {
    const envUrl = import.meta.env.VITE_WS_URL as string | undefined;
    if (envUrl) {
      this.url = envUrl;
    } else {
      const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
      this.url = `${protocol}://${window.location.host}/ws`;
    }
    this.connect();
  }

  private connect() {
    this.socket = new WebSocket(this.url);

    this.socket.onopen = () => {
      console.log('WS Connected');
      this.isConnected = true;
      this.flushQueue();
      this.notify({ type: 'connection_status', payload: 'connected' });
    };

    this.socket.onmessage = event => {
      try {
        const data = JSON.parse(event.data);
        this.notify(data);
      } catch (e) {
        console.error('WS Parse Error', e);
      }
    };

    this.socket.onclose = () => {
      console.log('WS Disconnected');
      this.isConnected = false;
      this.notify({ type: 'connection_status', payload: 'disconnected' });
      this.attemptReconnect();
    };

    this.socket.onerror = err => {
      console.error('WS Error', err);
      this.socket?.close();
    };
  }

  private attemptReconnect() {
    if (this.reconnectTimer) return;
    this.reconnectTimer = setTimeout(() => {
      console.log('🔄 Reconnecting...');
      this.reconnectTimer = null;
      this.connect();
    }, 5000);
  }

  private flushQueue() {
    while (this.messageQueue.length > 0 && this.isConnected) {
      const msg = this.messageQueue.shift();
      if (msg) this.socket?.send(msg);
    }
  }

  public send(payload: unknown) {
    const msg = JSON.stringify(payload);
    if (this.isConnected && this.socket?.readyState === WebSocket.OPEN) {
      this.socket.send(msg);
    } else {
      this.messageQueue.push(msg);
    }
  }

  public subscribe(callback: Subscriber) {
    this.subscribers.add(callback);
    return () => this.subscribers.delete(callback);
  }

  private notify(data: unknown) {
    this.subscribers.forEach(cb => cb(data));
  }
}

export const socketClient = new SocketClient();
