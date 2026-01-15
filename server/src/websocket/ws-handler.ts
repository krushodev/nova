import { FastifyRequest } from 'fastify';
import { WebSocket } from '@fastify/websocket';
import { connectionManager } from './ConnectionManager';

export const websocketHandler = (socket: WebSocket, req: FastifyRequest) => {
  connectionManager.handleConnection(socket);

  socket.on('message', (raw: Buffer) => {
    connectionManager.handleMessage(socket, raw.toString());
  });

  socket.send(JSON.stringify({ type: 'connection_ack', message: 'Connected to Nova Gateway' }));
};
