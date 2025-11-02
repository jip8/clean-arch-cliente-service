import { CacheService } from './CacheService';
import { redisClient } from '../../infrastructure/cache/RedisClient';

jest.mock('../../infrastructure/cache/RedisClient', () => ({
  redisClient: {
    set: jest.fn(),
    get: jest.fn(),
    del: jest.fn(),
    delPattern: jest.fn(),
  },
}));

jest.mock('../../config/logger', () => ({
  logger: {
    debug: jest.fn(),
    error: jest.fn(),
  },
}));

describe('CacheService', () => {
  let cacheService: CacheService;

  beforeEach(() => {
    cacheService = new CacheService('test');
    jest.clearAllMocks();
  });

  describe('set', () => {
    it('should set value in cache with prefix', async () => {
      const key = 'user:123';
      const value = { name: 'John' };
      const ttl = 3600;

      await cacheService.set(key, value, ttl);

      expect(redisClient.set).toHaveBeenCalledWith(
        'test:user:123',
        JSON.stringify(value),
        ttl
      );
    });

    it('should not throw error when redis fails', async () => {
      (redisClient.set as jest.Mock).mockRejectedValue(new Error('Redis error'));

      await expect(
        cacheService.set('key', 'value')
      ).resolves.not.toThrow();
    });
  });

  describe('get', () => {
    it('should get value from cache with prefix', async () => {
      const key = 'user:123';
      const value = { name: 'John' };
      (redisClient.get as jest.Mock).mockResolvedValue(JSON.stringify(value));

      const result = await cacheService.get(key);

      expect(redisClient.get).toHaveBeenCalledWith('test:user:123');
      expect(result).toEqual(value);
    });

    it('should return null when key not found', async () => {
      (redisClient.get as jest.Mock).mockResolvedValue(null);

      const result = await cacheService.get('nonexistent');

      expect(result).toBeNull();
    });

    it('should return null when redis fails', async () => {
      (redisClient.get as jest.Mock).mockRejectedValue(new Error('Redis error'));

      const result = await cacheService.get('key');

      expect(result).toBeNull();
    });
  });

  describe('delete', () => {
    it('should delete value from cache with prefix', async () => {
      const key = 'user:123';

      await cacheService.delete(key);

      expect(redisClient.del).toHaveBeenCalledWith('test:user:123');
    });

    it('should not throw error when redis fails', async () => {
      (redisClient.del as jest.Mock).mockRejectedValue(new Error('Redis error'));

      await expect(
        cacheService.delete('key')
      ).resolves.not.toThrow();
    });
  });

  describe('getOrSet', () => {
    it('should return cached value if exists', async () => {
      const key = 'user:123';
      const cachedValue = { name: 'John' };
      (redisClient.get as jest.Mock).mockResolvedValue(JSON.stringify(cachedValue));

      const fetchFunction = jest.fn();
      const result = await cacheService.getOrSet(key, fetchFunction);

      expect(result).toEqual(cachedValue);
      expect(fetchFunction).not.toHaveBeenCalled();
    });

    it('should fetch and cache value if not exists', async () => {
      const key = 'user:123';
      const fetchedValue = { name: 'John' };
      (redisClient.get as jest.Mock).mockResolvedValue(null);
      const fetchFunction = jest.fn().mockResolvedValue(fetchedValue);

      const result = await cacheService.getOrSet(key, fetchFunction);

      expect(result).toEqual(fetchedValue);
      expect(fetchFunction).toHaveBeenCalled();
      expect(redisClient.set).toHaveBeenCalledWith(
        'test:user:123',
        JSON.stringify(fetchedValue),
        undefined
      );
    });
  });
});
