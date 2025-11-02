import { createClient, RedisClientType } from 'redis';
import { env } from '../../config/env';
import { logger } from '../../config/logger';

class RedisClient {
  private static instance: RedisClient;
  private client: RedisClientType | null = null;

  private constructor() {}

  public static getInstance(): RedisClient {
    if (!RedisClient.instance) {
      RedisClient.instance = new RedisClient();
    }
    return RedisClient.instance;
  }

  public async connect(): Promise<RedisClientType> {
    if (this.client && this.client.isOpen) {
      return this.client;
    }

    try {
      this.client = createClient({
        socket: {
          host: env.redis.host,
          port: env.redis.port,
        },
        password: env.redis.password,
      });

      this.client.on('error', (err) => {
        logger.error('Redis Client Error:', err);
      });

      this.client.on('connect', () => {
        logger.info('Redis connected successfully');
      });

      await this.client.connect();
      return this.client;
    } catch (error) {
      logger.error('Redis connection error:', error);
      throw error;
    }
  }

  public async disconnect(): Promise<void> {
    if (this.client) {
      await this.client.quit();
      this.client = null;
      logger.info('Redis disconnected');
    }
  }

  public getClient(): RedisClientType {
    if (!this.client || !this.client.isOpen) {
      throw new Error('Redis not connected. Call connect() first.');
    }
    return this.client;
  }

  public isConnected(): boolean {
    return this.client !== null && this.client.isOpen;
  }

  public async set(key: string, value: string, ttl?: number): Promise<void> {
    const client = this.getClient();
    const ttlToUse = ttl || env.cacheTtl;
    await client.set(key, value, { EX: ttlToUse });
  }

  public async get(key: string): Promise<string | null> {
    const client = this.getClient();
    return await client.get(key);
  }

  public async del(key: string): Promise<void> {
    const client = this.getClient();
    await client.del(key);
  }

  public async delPattern(pattern: string): Promise<void> {
    const client = this.getClient();
    const keys = await client.keys(pattern);
    if (keys.length > 0) {
      await client.del(keys);
    }
  }
}

export const redisClient = RedisClient.getInstance();
