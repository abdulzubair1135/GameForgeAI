import { WebSocketServer, WebSocket } from 'ws';
import { Logger } from '@gameforge/shared';
import { WebSocketSyncMessage } from '@gameforge/types';

export class SyncServer {
  private logger = new Logger('SyncServer');
  private wss: WebSocketServer | null = null;
  private clients = new Set<WebSocket>();
  private port: number;
  private heartbeatInterval: NodeJS.Timeout | null = null;

  constructor() {
    this.port = parseInt(process.env.WS_PORT || '8392', 10);
  }

  // Start the WebSocket sync server
  start(): void {
    this.wss = new WebSocketServer({ port: this.port, host: '127.0.0.1' });
    this.logger.info(`WebSocket Live-Sync server starting on ws://127.0.0.1:${this.port}`);

    this.wss.on('connection', (ws: WebSocket) => {
      this.logger.info('New editor integration connection established.');
      this.clients.add(ws);

      // Welcome handshake
      const handshake: WebSocketSyncMessage = {
        event: 'sync:status_updated',
        timestamp: Date.now(),
        data: { connected: true, msg: 'Welcome to GameForge AI sync channel' }
      };
      ws.send(JSON.stringify(handshake));

      ws.on('message', (message: string) => {
        try {
          const parsed = JSON.parse(message);
          this.logger.debug(`Message received from connection:`, parsed);
        } catch (e: any) {
          this.logger.error('Failed to parse incoming WS packet:', e.message);
        }
      });

      ws.on('error', (err) => {
        this.logger.error('Client connection error:', err.message);
      });

      ws.on('close', () => {
        this.logger.info('Editor connection disconnected.');
        this.clients.delete(ws);
      });
    });

    // Start heartbeat loops
    this.heartbeatInterval = setInterval(() => {
      this.broadcast('sync:heartbeat', { alive: true });
    }, 10000);
  }

  // Broadcast sync events to all connected editors (e.g. Godot plugins)
  broadcast(event: WebSocketSyncMessage['event'], data: Record<string, any>): void {
    const payload: WebSocketSyncMessage = {
      event,
      timestamp: Date.now(),
      data
    };
    const serialized = JSON.stringify(payload);

    this.logger.debug(`Broadcasting event: ${event}`, data);
    for (const client of this.clients) {
      if (client.readyState === WebSocket.OPEN) {
        client.send(serialized);
      }
    }
  }

  // Stop the WebSocket sync server
  stop(): void {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
    }
    if (this.wss) {
      this.wss.close(() => {
        this.logger.info('WebSocket Live-Sync server stopped.');
      });
    }
  }
}

// Allow executable daemon runs
if (require.main === module) {
  const server = new SyncServer();
  server.start();

  process.on('SIGINT', () => {
    server.stop();
    process.exit(0);
  });
}
