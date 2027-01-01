import {
  Injectable,
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Inject,
  Optional,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Redis } from 'ioredis';

export type RateLimitScope = 'ip' | 'user' | 'company';

export interface RateLimitOptions {
  limit: number;
  windowSeconds: number;
  scope?: RateLimitScope;
}

export const RATE_LIMIT_KEY = 'rate_limit_options';

/** Attaches a per-route fixed-window rate limit enforced by RateLimitGuard. */
export const RateLimit = (
  limit: number,
  windowSeconds: number,
  scope: RateLimitScope = 'ip',
) => SetMetadata(RATE_LIMIT_KEY, { limit, windowSeconds, scope } as RateLimitOptions);

const MEMORY_BUCKET_CAP = 2000;

@Injectable()
export class RateLimitGuard implements CanActivate {
  private readonly memoryBuckets = new Map<string, { count: number; resetAt: number }>();

  constructor(
    private readonly reflector: Reflector,
    @Optional() @Inject('REDIS_CLIENT') private readonly redisClient?: Redis,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const options = this.reflector.getAllAndOverride<RateLimitOptions>(RATE_LIMIT_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!options || options.limit <= 0 || options.windowSeconds <= 0) {
      return true;
    }

    const http = context.switchToHttp();
    const request = http.getRequest();
    const response = http.getResponse();

    const identifier = this.resolveIdentifier(request, options.scope || 'ip');
    const bucketKey = `rl:${context.getClass().name}:${context.getHandler().name}:${identifier}`;

    const { count, ttlSeconds } = await this.consumeToken(bucketKey, options.windowSeconds);
    const remaining = Math.max(0, options.limit - count);
    const resetEpoch = Math.ceil(Date.now() / 1000) + ttlSeconds;

    if (response?.setHeader) {
      response.setHeader('X-RateLimit-Limit', String(options.limit));
      response.setHeader('X-RateLimit-Remaining', String(remaining));
      response.setHeader('X-RateLimit-Reset', String(resetEpoch));
    }

    if (count > options.limit) {
      if (response?.setHeader) {
        response.setHeader('Retry-After', String(ttlSeconds));
      }
      throw new HttpException(
        {
          message: 'Too many requests. Please try again later.',
          code: 'RATE_LIMITED',
          retryAfter: ttlSeconds,
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    return true;
  }

  private resolveIdentifier(request: any, scope: RateLimitScope): string {
    const user = request?.user;
    if (scope === 'company' && user?.company_id) {
      return `company:${user.company_id}`;
    }
    if ((scope === 'user' || scope === 'company') && user?.user_id) {
      return `user:${user.user_id}`;
    }
    const rawIp =
      request?.ip ||
      request?.socket?.remoteAddress ||
      request?.connection?.remoteAddress ||
      'unknown';
    return `ip:${String(rawIp)}`;
  }

  private async consumeToken(
    key: string,
    windowSeconds: number,
  ): Promise<{ count: number; ttlSeconds: number }> {
    if (this.redisClient) {
      try {
        const count = await this.redisClient.incr(key);
        if (count === 1) {
          await this.redisClient.expire(key, windowSeconds);
          return { count, ttlSeconds: windowSeconds };
        }
        const ttl = await this.redisClient.ttl(key);
        if (ttl < 0) {
          await this.redisClient.expire(key, windowSeconds);
          return { count, ttlSeconds: windowSeconds };
        }
        return { count, ttlSeconds: Math.max(1, ttl) };
      } catch {
        // Fall back to bounded local buckets when Redis is unreachable.
      }
    }
    return this.consumeMemoryToken(key, windowSeconds);
  }

  private consumeMemoryToken(
    key: string,
    windowSeconds: number,
  ): { count: number; ttlSeconds: number } {
    const now = Date.now();
    if (this.memoryBuckets.size >= MEMORY_BUCKET_CAP) {
      for (const [k, entry] of this.memoryBuckets) {
        if (entry.resetAt <= now) this.memoryBuckets.delete(k);
      }
      if (this.memoryBuckets.size >= MEMORY_BUCKET_CAP) {
        const oldest = this.memoryBuckets.keys().next().value;
        if (oldest) this.memoryBuckets.delete(oldest);
      }
    }

    const existing = this.memoryBuckets.get(key);
    if (!existing || existing.resetAt <= now) {
      const resetAt = now + windowSeconds * 1000;
      this.memoryBuckets.set(key, { count: 1, resetAt });
      return { count: 1, ttlSeconds: windowSeconds };
    }

    existing.count += 1;
    const ttlSeconds = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
    return { count: existing.count, ttlSeconds };
  }
}
