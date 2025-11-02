import { redisClient } from '../../infrastructure/cache/RedisClient';
import { logger } from '../../config/logger';

export class CacheService {
  private prefix: string;

  constructor(prefix: string = 'app') {
    this.prefix = prefix;
  }

  private getKey(key: string): string {
    return `${this.prefix}:${key}`;
  }

  public async set(key: string, value: any, ttl?: number): Promise<void> {
    try {
      const cacheKey = this.getKey(key);
      const serializedValue = JSON.stringify(value);
      await redisClient.set(cacheKey, serializedValue, ttl);
      logger.debug(`Cache set: ${cacheKey}`);
    } catch (error) {
      logger.error(`Error setting cache for key ${key}:`, error);
    }
  }

  public async get<T>(key: string): Promise<T | null> {
    try {
      const cacheKey = this.getKey(key);
      const value = await redisClient.get(cacheKey);

      if (value) {
        logger.debug(`Cache hit: ${cacheKey}`);
        return JSON.parse(value) as T;
      }

      logger.debug(`Cache miss: ${cacheKey}`);
      return null;
    } catch (error) {
      logger.error(`Error getting cache for key ${key}:`, error);
      return null;
    }
  }

  public async delete(key: string): Promise<void> {
    try {
      const cacheKey = this.getKey(key);
      await redisClient.del(cacheKey);
      logger.debug(`Cache deleted: ${cacheKey}`);
    } catch (error) {
      logger.error(`Error deleting cache for key ${key}:`, error);
    }
  }

  public async deletePattern(pattern: string): Promise<void> {
    try {
      const cachePattern = this.getKey(pattern);
      await redisClient.delPattern(cachePattern);
      logger.debug(`Cache pattern deleted: ${cachePattern}`);
    } catch (error) {
      logger.error(`Error deleting cache pattern ${pattern}:`, error);
    }
  }

  public async getOrSet<T>(
    key: string,
    fetchFunction: () => Promise<T>,
    ttl?: number
  ): Promise<T> {
    const cachedValue = await this.get<T>(key);

    if (cachedValue !== null) {
      return cachedValue;
    }

    const value = await fetchFunction();
    await this.set(key, value, ttl);

    return value;
  }
}
