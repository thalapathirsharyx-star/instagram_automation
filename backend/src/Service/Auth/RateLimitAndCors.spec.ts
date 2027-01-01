import '../../polyfills';
import 'reflect-metadata';
import { HttpException, HttpStatus } from '@nestjs/common';
import { GUARDS_METADATA } from '@nestjs/common/constants';
import { Reflector } from '@nestjs/core';
import { RateLimitGuard, RATE_LIMIT_KEY } from './RateLimitGuard.service';
import { isAllowedCorsOrigin } from '@Config/Cors';
import { ExceptionHelper } from '@Helper/Exception.helper';
import { error_log } from '@Database/Table/Admin/error_log';
import { LoginController } from '@Controller/Auth/Login.controller';
import { InstagramController } from '@Controller/Instagram.controller';
import { BroadcastController } from '@Controller/Broadcast.controller';

function makeExecutionContext(handler: any, targetClass: any, reqData: any, headers: Record<string, string>) {
  return {
    switchToHttp: () => ({
      getRequest: () => reqData,
      getResponse: () => ({
        setHeader: (k: string, v: string) => {
          headers[k] = v;
        },
      }),
    }),
    getHandler: () => handler,
    getClass: () => targetClass,
  } as any;
}

describe('RateLimitGuard, CORS Allowlist & ExceptionHelper', () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
    jest.restoreAllMocks();
  });

  describe('RateLimitGuard', () => {
    it('enforces limits with Retry-After and X-RateLimit-* headers via Redis', async () => {
      const store = new Map<string, number>();
      const redis = {
        incr: jest.fn(async (k: string) => {
          const next = (store.get(k) || 0) + 1;
          store.set(k, next);
          return next;
        }),
        expire: jest.fn().mockResolvedValue(1),
        ttl: jest.fn().mockResolvedValue(42),
      };
      const reflector = new Reflector();
      jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue({ limit: 2, windowSeconds: 60, scope: 'ip' });
      const guard = new RateLimitGuard(reflector, redis as any);

      const h1: Record<string, string> = {};
      await expect(guard.canActivate(makeExecutionContext(function login() {}, class LoginCtrl {}, { ip: '1.2.3.4' }, h1))).resolves.toBe(true);
      expect(h1['X-RateLimit-Limit']).toBe('2');
      expect(h1['X-RateLimit-Remaining']).toBe('1');

      const h2: Record<string, string> = {};
      await expect(guard.canActivate(makeExecutionContext(function login() {}, class LoginCtrl {}, { ip: '1.2.3.4' }, h2))).resolves.toBe(true);
      expect(h2['X-RateLimit-Remaining']).toBe('0');

      const h3: Record<string, string> = {};
      await expect(guard.canActivate(makeExecutionContext(function login() {}, class LoginCtrl {}, { ip: '1.2.3.4' }, h3))).rejects.toMatchObject({
        status: HttpStatus.TOO_MANY_REQUESTS,
      });
      expect(h3['Retry-After']).toBe('42');
      expect(h3['X-RateLimit-Remaining']).toBe('0');
    });

    it('falls back to bounded memory throttling when Redis throws and isolates company scope', async () => {
      const failingRedis = {
        incr: jest.fn().mockRejectedValue(new Error('redis down')),
      };
      const reflector = new Reflector();
      jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue({ limit: 1, windowSeconds: 60, scope: 'company' });
      const guard = new RateLimitGuard(reflector, failingRedis as any);

      const hA: Record<string, string> = {};
      await expect(
        guard.canActivate(makeExecutionContext(function send() {}, class CrmCtrl {}, { user: { company_id: 'c-a' }, ip: '1.1.1.1' }, hA))
      ).resolves.toBe(true);

      const hB: Record<string, string> = {};
      await expect(
        guard.canActivate(makeExecutionContext(function send() {}, class CrmCtrl {}, { user: { company_id: 'c-b' }, ip: '1.1.1.1' }, hB))
      ).resolves.toBe(true);

      const hA2: Record<string, string> = {};
      await expect(
        guard.canActivate(makeExecutionContext(function send() {}, class CrmCtrl {}, { user: { company_id: 'c-a' }, ip: '1.1.1.1' }, hA2))
      ).rejects.toThrow(HttpException);
      expect(hA2['Retry-After']).toBeDefined();
    });
  });

  describe('CORS Allowlist', () => {
    it('allows production domains, localhost, explicit ALLOWED_ORIGINS, and rejects arbitrary .vercel.app origins', () => {
      process.env.ALLOWED_ORIGINS = 'https://preview.example.com';

      expect(isAllowedCorsOrigin('https://app.flazly.com')).toBe(true);
      expect(isAllowedCorsOrigin('https://localhost:5173')).toBe(true);
      expect(isAllowedCorsOrigin('https://preview.example.com')).toBe(true);
      expect(isAllowedCorsOrigin('https://evil-attacker.vercel.app')).toBe(false);
    });
  });

  describe('Controller rate limit metadata & ExceptionHelper', () => {
    it('attaches RateLimitGuard and metadata to auth and heavy endpoints', () => {
      for (const method of ['UserLogin', 'Register', 'ForgotPassword', 'ResetPassword', 'ResendVerification', 'Confirm2FA']) {
        const fn = (LoginController.prototype as any)[method];
        expect(Reflect.getMetadata(GUARDS_METADATA, fn)).toEqual(expect.arrayContaining([RateLimitGuard]));
        expect(Reflect.getMetadata(RATE_LIMIT_KEY, fn)).toBeDefined();
      }
      expect(Reflect.getMetadata(GUARDS_METADATA, InstagramController.prototype.Process)).toEqual(
        expect.arrayContaining([RateLimitGuard])
      );
      expect(Reflect.getMetadata(GUARDS_METADATA, BroadcastController.prototype.SendBroadcast)).toEqual(
        expect.arrayContaining([RateLimitGuard])
      );
    });

    it('skips error_log DB insert on 429 and masks 500 details in production', async () => {
      const insertSpy = jest.spyOn(error_log, 'insert').mockResolvedValue({} as any);
      const filter = new ExceptionHelper();
      const json = jest.fn();
      const status = jest.fn().mockReturnValue({ json });
      const makeHost = () => ({
        switchToHttp: () => ({
          getResponse: () => ({ status, req: { url: '/api/v1/Auth/Login', ip: '127.0.0.1' } }),
        }),
      });

      await filter.catch(new HttpException('Too many requests', 429), makeHost() as any);
      expect(insertSpy).not.toHaveBeenCalled();
      expect(status).toHaveBeenCalledWith(429);

      process.env.NODE_ENV = 'production';
      await filter.catch(new Error('SELECT * FROM secret_table failed'), makeHost() as any);
      expect(insertSpy).toHaveBeenCalledTimes(1);
      expect(status).toHaveBeenCalledWith(500);
      expect(json).toHaveBeenCalledWith({ Type: 'E', Message: 'Internal server error' });
    });
  });
});
