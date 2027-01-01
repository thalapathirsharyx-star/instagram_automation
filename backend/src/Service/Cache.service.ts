import { Inject, Injectable } from '@nestjs/common';
import { Redis } from 'ioredis';

@Injectable()
export class CacheService {
  private ProjectName = "JewelStock:"
  constructor(
    @Inject("REDIS_CLIENT") private readonly redisClient: Redis
  ) { }


  async Get(Key: string) {
    if (process.env.REDIS_ENABLE == "false") {
      return [];
    }
    try {
      const Keys = await this.redisClient.keys(this.ProjectName + Key);
      if (Keys.length > 0) {
        const ResultData = await this.redisClient.mget(...Keys);
        return ResultData.map((data) => JSON.parse(data));
      }
      return [];
    } catch (err: any) {
      console.warn('[CACHE] Redis unavailable during Get, falling back to DB:', err.message);
      return [];
    }
  }

  async Store(Key: string, DataList: any) {
    if (process.env.REDIS_ENABLE == "false") {
      return;
    }
    try {
      for (const Data of DataList) {
        if (Data.Type == "E") {
          return;
        }
        await this.redisClient.set(`${this.ProjectName + Key}:${Data.id}`, JSON.stringify(Data));
      }
    } catch (err: any) {
      console.warn('[CACHE] Redis unavailable during Store, skipping:', err.message);
    }
  }

  async Remove(Key: string, DataList: any) {
    if (process.env.REDIS_ENABLE == "false") {
      return;
    }
    if (DataList.Type == "E") {
      return;
    }
    try {
      await this.redisClient.del(`${this.ProjectName + Key}`);
    } catch (err: any) {
      console.warn('[CACHE] Redis unavailable during Remove, skipping:', err.message);
    }
  }

}
