"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SyncServer = void 0;
const ws_1 = require("ws");
const shared_1 = require("@gameforge/shared");
class SyncServer {
    logger = new shared_1.Logger('SyncServer');
    wss = null;
    clients = new Set();
    port;
    heartbeatInterval = null;
    constructor() {
        this.port = parseInt(process.env.WS_PORT || '8392', 10);
    }
    // Start the WebSocket sync server
    start() {
        this.wss = new ws_1.WebSocketServer({ port: this.port, host: '127.0.0.1' });
        this.logger.info(`WebSocket Live-Sync server starting on ws://127.0.0.1:${this.port}`);
        this.wss.on('connection', (ws) => {
            this.logger.info('New editor integration connection established.');
            this.clients.add(ws);
            // Welcome handshake
            const handshake = {
                event: 'sync:status_updated',
                timestamp: Date.now(),
                data: { connected: true, msg: 'Welcome to GameForge AI sync channel' }
            };
            ws.send(JSON.stringify(handshake));
            ws.on('message', (message) => {
                try {
                    const parsed = JSON.parse(message);
                    this.logger.debug(`Message received from connection:`, parsed);
                }
                catch (e) {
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
    broadcast(event, data) {
        const payload = {
            event,
            timestamp: Date.now(),
            data
        };
        const serialized = JSON.stringify(payload);
        this.logger.debug(`Broadcasting event: ${event}`, data);
        for (const client of this.clients) {
            if (client.readyState === ws_1.WebSocket.OPEN) {
                client.send(serialized);
            }
        }
    }
    // Stop the WebSocket sync server
    stop() {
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
exports.SyncServer = SyncServer;
// Allow executable daemon runs
if (require.main === module) {
    const server = new SyncServer();
    server.start();
    process.on('SIGINT', () => {
        server.stop();
        process.exit(0);
    });
}
