import '../polyfills';
import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Server, Socket } from 'socket.io';
import { corsOriginCallback } from '../Config/Cors';

export const companyRoom = (companyId: string) => `company:${companyId}`;

@WebSocketGateway({
  cors: {
    origin: corsOriginCallback,
    credentials: true,
  },
})
export class InstagramGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  afterInit(server: Server) {
    // Reject unauthenticated or non-tenant clients during the Socket.IO handshake.
    server.use((client: Socket, next) => {
      const companyId = this.authenticateClient(client);
      if (!companyId) {
        return next(new Error('Unauthorized'));
      }
      client.data.companyId = companyId;
      next();
    });
    console.log('Instagram Gateway Initialized');
  }

  async handleConnection(client: Socket) {
    const companyId = client.data?.companyId || this.authenticateClient(client);
    if (!companyId) {
      console.warn(`[WS] Rejected unauthorized socket connection: ${client.id}`);
      client.disconnect(true);
      return;
    }

    client.data.companyId = companyId;
    await client.join(companyRoom(companyId));
    console.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
  }

  private extractToken(client: Socket): string | null {
    const authToken = client.handshake?.auth?.token;
    const headerAuth = client.handshake?.headers?.authorization;
    const raw =
      (typeof authToken === 'string' && authToken) ||
      (typeof headerAuth === 'string' && headerAuth) ||
      '';
    const trimmed = raw.trim();
    if (!trimmed) return null;
    return trimmed.replace(/^Bearer\s+/i, '');
  }

  private authenticateClient(client: Socket): string | null {
    const token = this.extractToken(client);
    if (!token) return null;

    const secret = this.configService.get<string>('JWT.SecertToken');
    if (!secret) return null;

    try {
      const payload = this.jwtService.verify(token, { secret });
      if (!payload?.company_id) {
        return null;
      }
      return String(payload.company_id);
    } catch {
      return null;
    }
  }

  /** Emits an inbox update strictly to clients authenticated for that message's workspace. */
  emitNewMessage(message: any) {
    const companyId = message?.company_id || message?.lead?.company_id;
    if (!companyId || !this.server) {
      return;
    }
    this.server.to(companyRoom(String(companyId))).emit('new_message', message);
  }

  /** Emits a wallet balance update strictly to clients in that workspace room. */
  emitBalanceUpdate(companyId: string, balance: number) {
    if (!companyId || !this.server) {
      return;
    }
    this.server.to(companyRoom(String(companyId))).emit('balance_update', { balance });
  }

  /** Emits live subscription/plan changes strictly to clients in that workspace room. */
  emitPlanUpdated(companyId: string, payload: any) {
    if (!companyId || !this.server) {
      return;
    }
    this.server.to(companyRoom(String(companyId))).emit('plan_updated', payload);
  }
}
