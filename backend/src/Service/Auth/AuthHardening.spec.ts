import '../../polyfills';
import { ForbiddenException } from '@nestjs/common';
import * as speakeasy from 'speakeasy';
import { AuthService } from './Auth.service';
import { TwoFactorEnforcedGuard } from './TwoFactorEnforcedGuard.service';
import { LoginController } from '@Controller/Auth/Login.controller';
import { UserService } from '@Service/Admin/User.service';
import { ErrorLogService } from '@Service/Admin/ErrorLog.service';
import { user } from '@Database/Table/Admin/user';
import { error_log } from '@Database/Table/Admin/error_log';

function fakeRedis() {
  const store = new Map<string, string>();
  const ttls = new Map<string, number>();
  return {
    store,
    get: jest.fn(async (k: string) => store.get(k) ?? null),
    set: jest.fn(async (k: string, v: string, _ex?: any, s?: number) => {
      store.set(k, v);
      if (typeof s === 'number') ttls.set(k, s);
      return 'OK';
    }),
    incr: jest.fn(async (k: string) => {
      const next = (Number(store.get(k)) || 0) + 1;
      store.set(k, String(next));
      return next;
    }),
    expire: jest.fn(async (k: string, s: number) => {
      ttls.set(k, s);
      return 1;
    }),
    ttl: jest.fn(async (k: string) => ttls.get(k) ?? 300),
    del: jest.fn(async (k: string) => {
      store.delete(k);
      ttls.delete(k);
      return 1;
    }),
  };
}

describe('Auth, 2FA, OTP, XSS & Secret Hygiene', () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
    jest.restoreAllMocks();
  });

  describe('AuthService session sanitization, Register, Confirm2FA, Disable2FA', () => {
    it('strips instagram_access_token and instagram_app_secret from session payloads', async () => {
      const redis = fakeRedis();
      const jwtService = { sign: jest.fn().mockReturnValue('signed-jwt') } as any;
      const service = new AuthService(
        jwtService,
        {} as any,
        { Compare: jest.fn().mockResolvedValue(true) } as any,
        redis as any,
        { SendAlert: jest.fn() } as any,
        {} as any
      );

      jest.spyOn(user, 'findOne').mockResolvedValue({
        id: 'u1',
        email: 'owner@acme.com',
        password: 'hash',
        status: true,
        is_verified: true,
        two_factor_enabled: false,
        user_role_id: 'r1',
        user_role: { code: 'CLIENT_ADMIN', name: 'Client Admin' },
        company: {
          id: 'comp-1',
          name: 'Acme',
          status: true,
          instagram_business_id: 'ig-1',
          instagram_access_token: 'SECRET_META_TOKEN',
          instagram_app_secret: 'SECRET_APP_SECRET',
        },
      } as any);

      const res = await service.ValidateUser('owner@acme.com', 'MyPass123!');
      expect(res.user.company.instagram_access_token).toBeUndefined();
      expect(res.user.company.instagram_app_secret).toBeUndefined();
      expect(res.user.company.instagram_connected).toBe(true);
      expect(jwtService.sign.mock.calls[0][0].company.instagram_access_token).toBeUndefined();
    });

    it('rejects SOCIAL_PROVISIONING_PASSWORD on public Register', async () => {
      const service = new AuthService({} as any, {} as any, {} as any, {} as any, {} as any, {} as any);
      await expect(
        service.Register({
          first_name: 'Alice',
          company_name: 'Acme',
          email: 'alice@acme.com',
          password: 'GoogleUser123!!',
          terms_accepted: true,
          privacy_accepted: true,
        } as any)
      ).rejects.toThrow(/Google Sign-In/);
    });

    it('refuses Confirm2FA while locked out before evaluating TOTP codes', async () => {
      const redis = fakeRedis();
      await redis.set('admin_login_lock:2fa:admin@acme.com', '5', 'EX', 600);
      const service = new AuthService(
        { verify: jest.fn().mockReturnValue({ user_id: 'u1', pending_2fa: true }) } as any,
        { Decrypt: jest.fn() } as any,
        {} as any,
        redis as any,
        {} as any,
        {} as any
      );
      jest.spyOn(user, 'findOne').mockResolvedValue({
        id: 'u1',
        email: 'admin@acme.com',
        status: true,
        two_factor_secret: 'enc',
      } as any);

      await expect(service.Confirm2FA('temp', '123456', '127.0.0.1')).rejects.toThrow(/Too many failed/);
    });

    it('requires valid TOTP or password to disable 2FA', async () => {
      const secret = speakeasy.generateSecret({ length: 20 });
      const token = speakeasy.totp({ secret: secret.base32, encoding: 'base32' });
      const mockUser = {
        id: 'u1',
        email: 'user@acme.com',
        password: 'hash',
        two_factor_enabled: true,
        two_factor_secret: 'enc-secret',
        two_factor_recovery_codes: [],
        user_role: { code: 'CLIENT_ADMIN' },
        save: jest.fn().mockResolvedValue(undefined),
      };
      jest.spyOn(user, 'findOne').mockResolvedValue(mockUser as any);

      const service = new AuthService(
        {} as any,
        { Decrypt: jest.fn().mockReturnValue(secret.base32) } as any,
        { Compare: jest.fn().mockResolvedValue(false) } as any,
        {} as any,
        { SendAlert: jest.fn() } as any,
        {} as any
      );

      await expect(service.Disable2FA('u1')).rejects.toThrow(/required to disable 2FA/);
      await expect(service.Disable2FA('u1', { totp_code: '000000' })).rejects.toThrow(/required to disable 2FA/);
      await expect(service.Disable2FA('u1', { password: 'GoogleUser123!!' })).rejects.toThrow(/required to disable 2FA/);

      const ok = await service.Disable2FA('u1', { totp_code: token });
      expect(ok).toEqual({ success: true });
      expect(mockUser.two_factor_enabled).toBe(false);
      expect(mockUser.two_factor_secret).toBeNull();
    });
  });

  describe('LoginController.UnsubscribeGet', () => {
    it('HTML-escapes email addresses before rendering', async () => {
      const auth = {
        UnsubscribeMarketing: jest.fn().mockResolvedValue({
          success: true,
          email: '<script>alert(1)</script>@example.com',
        }),
      } as any;
      const ctrl = new LoginController(auth, {} as any);
      const send = jest.fn();
      const res = { status: jest.fn().mockReturnValue({ send }) };

      await ctrl.UnsubscribeGet('<script>alert(1)</script>@example.com', res);
      const html = send.mock.calls[0][0] as string;
      expect(html).not.toContain('<script>alert(1)</script>');
      expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;@example.com');
    });
  });

  describe('UserService OTP security', () => {
    it('enforces Redis OTP expiry and 5-attempt lockout on ResetPassword', async () => {
      const redis = fakeRedis();
      const userService = new UserService(
        { ForgotPassword: jest.fn().mockResolvedValue({ status: true }) } as any,
        { Encrypt: jest.fn().mockReturnValue('enc-u1'), Decrypt: jest.fn().mockReturnValue('u1') } as any,
        { Hash: jest.fn().mockResolvedValue('new-hash') } as any,
        {} as any,
        {} as any,
        redis as any
      );

      const mockUser = {
        id: 'u1',
        email: 'user@acme.com',
        reset_otp: null as number | null,
        password: 'old',
        save: jest.fn().mockResolvedValue(undefined),
      };
      jest.spyOn(user, 'findOne').mockResolvedValue(mockUser as any);

      await userService.ForgotPassword('user@acme.com');
      expect(mockUser.reset_otp).toBeGreaterThanOrEqual(100000);
      expect(redis.store.get('pwd_reset_otp:u1')).toBe(String(mockUser.reset_otp));

      for (let i = 0; i < 5; i++) {
        await expect(
          userService.ResetPassword({ user_id: 'enc-u1', reset_otp: '000000', password: 'NewPassword1!' } as any)
        ).rejects.toThrow(/Invalid Reset OTP/);
      }

      await expect(
        userService.ResetPassword({ user_id: 'enc-u1', reset_otp: String(mockUser.reset_otp), password: 'NewPassword1!' } as any)
      ).rejects.toThrow(/Too many invalid reset attempts/);
    });
  });

  describe('ErrorLogService.DeleteByAsOfDate', () => {
    it('fails closed without ERROR_LOG_DELETE_SECRET and validates against env secret', async () => {
      delete process.env.ERROR_LOG_DELETE_SECRET;
      const service = new ErrorLogService({} as any);
      const deleteSpy = jest.spyOn(error_log, 'delete').mockResolvedValue({} as any);

      await expect(service.DeleteByAsOfDate({ password: 'Login@321!!', as_of_date: new Date() } as any)).rejects.toThrow(/not configured/);

      process.env.ERROR_LOG_DELETE_SECRET = 'SuperSecretRotateMe!';
      await expect(service.DeleteByAsOfDate({ password: 'Login@321!!', as_of_date: new Date() } as any)).rejects.toThrow(/Password incorrect/);

      await service.DeleteByAsOfDate({ password: 'SuperSecretRotateMe!', as_of_date: new Date() } as any);
      expect(deleteSpy).toHaveBeenCalled();
    });
  });

  describe('TwoFactorEnforcedGuard', () => {
    it('blocks SUPER_ADMIN without 2FA when policy is enforced while allowing 2fa setup routes', async () => {
      const redis = fakeRedis();
      await redis.set('system:2fa_enforced', 'true');
      const guard = new TwoFactorEnforcedGuard(redis as any);

      const blockedCtx = {
        switchToHttp: () => ({
          getRequest: () => ({
            user: { user_role_code: 'SUPER_ADMIN', two_factor_enabled: false },
            originalUrl: '/api/v1/Admin/Stats',
          }),
        }),
      } as any;
      await expect(guard.canActivate(blockedCtx)).rejects.toThrow(ForbiddenException);

      const setupCtx = {
        switchToHttp: () => ({
          getRequest: () => ({
            user: { user_role_code: 'SUPER_ADMIN', two_factor_enabled: false },
            originalUrl: '/api/v1/Auth/2fa/setup',
          }),
        }),
      } as any;
      await expect(guard.canActivate(setupCtx)).resolves.toBe(true);
    });
  });
});
