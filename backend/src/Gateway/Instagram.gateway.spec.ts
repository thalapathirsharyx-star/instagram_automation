import '../polyfills';
import { InstagramGateway, companyRoom } from './Instagram.gateway';

describe('InstagramGateway tenant isolation', () => {
  let gateway: InstagramGateway;
  let jwtService: { verify: jest.Mock };
  let configService: { get: jest.Mock };
  let roomEmit: jest.Mock;
  let server: { emit: jest.Mock; to: jest.Mock; use: jest.Mock };

  beforeEach(() => {
    jwtService = { verify: jest.fn() };
    configService = { get: jest.fn().mockReturnValue('test-secret') };
    roomEmit = jest.fn();
    server = {
      emit: jest.fn(),
      to: jest.fn().mockReturnValue({ emit: roomEmit }),
      use: jest.fn(),
    };

    gateway = new InstagramGateway(jwtService as any, configService as any);
    gateway.server = server as any;

    jest.spyOn(console, 'log').mockImplementation(() => undefined);
    jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  });

  afterEach(() => jest.restoreAllMocks());

  function mockSocket(overrides: any = {}) {
    return {
      id: 'sock-1',
      handshake: { auth: {}, headers: {}, ...overrides.handshake },
      data: { ...overrides.data },
      join: jest.fn().mockResolvedValue(undefined),
      disconnect: jest.fn(),
    };
  }

  it('rejects handshake middleware connections missing a valid token or company_id', () => {
    gateway.afterInit(server as any);
    const middleware = server.use.mock.calls[0][0];

    const missingNext = jest.fn();
    middleware(mockSocket(), missingNext);
    expect(missingNext).toHaveBeenCalledWith(expect.any(Error));

    jwtService.verify.mockReturnValue({ user_id: 'admin-1', user_role_code: 'SUPER_ADMIN' });
    const noTenantNext = jest.fn();
    middleware(mockSocket({ handshake: { auth: { token: 'good-jwt' } } }), noTenantNext);
    expect(noTenantNext).toHaveBeenCalledWith(expect.any(Error));
  });

  it('authenticates handshake tokens and joins only the tenant company room', async () => {
    jwtService.verify.mockReturnValue({ user_id: 'u-1', company_id: 'comp-a' });
    const socket = mockSocket({ handshake: { auth: { token: 'Bearer valid-jwt' } } });

    gateway.afterInit(server as any);
    const middleware = server.use.mock.calls[0][0];
    const next = jest.fn();
    middleware(socket, next);

    expect(next).toHaveBeenCalledWith();
    expect(jwtService.verify).toHaveBeenCalledWith('valid-jwt', { secret: 'test-secret' });

    await gateway.handleConnection(socket as any);
    expect(socket.join).toHaveBeenCalledWith(companyRoom('comp-a'));
    expect(socket.disconnect).not.toHaveBeenCalled();
  });

  it('disconnects unauthorized clients in handleConnection when middleware data is absent', async () => {
    jwtService.verify.mockImplementation(() => { throw new Error('invalid'); });
    const badSocket = mockSocket({ handshake: { headers: { authorization: 'Bearer bad' } } });

    await gateway.handleConnection(badSocket as any);
    expect(badSocket.disconnect).toHaveBeenCalledWith(true);
    expect(badSocket.join).not.toHaveBeenCalled();
  });

  it('emits new_message only to the target company room and never globally', () => {
    gateway.emitNewMessage({ id: 'm1', company_id: 'comp-a', message_text: 'hi' });
    expect(server.to).toHaveBeenCalledWith('company:comp-a');
    expect(roomEmit).toHaveBeenCalledWith('new_message', expect.objectContaining({ id: 'm1' }));
    expect(server.emit).not.toHaveBeenCalled();

    gateway.emitNewMessage({ lead: { id: 'l2', company_id: 'comp-b' } });
    expect(server.to).toHaveBeenCalledWith('company:comp-b');
    expect(server.emit).not.toHaveBeenCalled();
  });

  it('drops emissions that omit company_id (fail-closed)', () => {
    gateway.emitNewMessage({ id: 'm-orphan', message_text: 'leak?' });
    expect(server.to).not.toHaveBeenCalled();
    expect(server.emit).not.toHaveBeenCalled();
  });

  it('scopes balance_update emissions to the target company room', () => {
    gateway.emitBalanceUpdate('comp-c', 42);
    expect(server.to).toHaveBeenCalledWith('company:comp-c');
    expect(roomEmit).toHaveBeenCalledWith('balance_update', { balance: 42 });
    expect(server.emit).not.toHaveBeenCalled();
  });

  it('scopes plan_updated emissions to the target company room and drops empty companyId', () => {
    gateway.emitPlanUpdated('', { plan: 'Pro' });
    expect(server.to).not.toHaveBeenCalled();

    gateway.emitPlanUpdated('comp-d', { plan: 'Business', is_complimentary: true });
    expect(server.to).toHaveBeenCalledWith('company:comp-d');
    expect(roomEmit).toHaveBeenCalledWith('plan_updated', { plan: 'Business', is_complimentary: true });
    expect(server.emit).not.toHaveBeenCalled();
  });
});
