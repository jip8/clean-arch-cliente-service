import { Collection } from 'mongodb';
import { BaseRepository } from './BaseRepository';
import { BaseEntity } from '../../../domain/entities/BaseEntity';
import { mongoConnection } from './connection';

class TestEntity extends BaseEntity {
  constructor(
    public name: string,
    id?: string,
    createdAt?: Date,
    updatedAt?: Date
  ) {
    super(id, createdAt, updatedAt);
  }

  toObject(): Record<string, any> {
    return {
      id: this.id,
      name: this.name,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}

class TestRepository extends BaseRepository<TestEntity> {
  constructor() {
    super('test-collection');
  }

  protected toDocument(entity: TestEntity): any {
    return {
      id: entity.id,
      name: entity.name,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }

  protected toEntity(document: any): TestEntity {
    return new TestEntity(
      document.name,
      document.id,
      document.createdAt,
      document.updatedAt
    );
  }
}

jest.mock('./connection', () => ({
  mongoConnection: {
    getDb: jest.fn(() => ({
      collection: jest.fn(() => mockCollection),
    })),
  },
}));

const mockCollection: Partial<Collection> = {
  insertOne: jest.fn(),
  findOneAndUpdate: jest.fn(),
  findOne: jest.fn(),
  find: jest.fn(() => ({
    toArray: jest.fn(),
  })) as any,
  deleteOne: jest.fn(),
  countDocuments: jest.fn(),
  createIndexes: jest.fn(),
};

describe('BaseRepository', () => {
  let repository: TestRepository;

  beforeEach(() => {
    repository = new TestRepository();
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should insert entity into collection', async () => {
      const entity = new TestEntity('Test Name');
      (mockCollection.insertOne as jest.Mock).mockResolvedValue({ insertedId: entity.id });

      const result = await repository.create(entity);

      expect(mockCollection.insertOne).toHaveBeenCalledWith({
        id: entity.id,
        name: entity.name,
        createdAt: entity.createdAt,
        updatedAt: entity.updatedAt,
      });
      expect(result).toBe(entity);
    });
  });

  describe('findById', () => {
    it('should find entity by id', async () => {
      const id = 'test-id';
      const document = {
        id,
        name: 'Test Name',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      (mockCollection.findOne as jest.Mock).mockResolvedValue(document);

      const result = await repository.findById(id);

      expect(mockCollection.findOne).toHaveBeenCalledWith({ id });
      expect(result).toBeInstanceOf(TestEntity);
      expect(result?.id).toBe(id);
      expect(result?.name).toBe(document.name);
    });

    it('should return null when entity not found', async () => {
      (mockCollection.findOne as jest.Mock).mockResolvedValue(null);

      const result = await repository.findById('nonexistent-id');

      expect(result).toBeNull();
    });
  });

  describe('findAll', () => {
    it('should return all entities', async () => {
      const documents = [
        { id: '1', name: 'Name 1', createdAt: new Date(), updatedAt: new Date() },
        { id: '2', name: 'Name 2', createdAt: new Date(), updatedAt: new Date() },
      ];
      const mockFind = {
        toArray: jest.fn().mockResolvedValue(documents),
      };
      (mockCollection.find as jest.Mock).mockReturnValue(mockFind);

      const result = await repository.findAll();

      expect(result).toHaveLength(2);
      expect(result[0]).toBeInstanceOf(TestEntity);
      expect(result[0].name).toBe('Name 1');
    });
  });

  describe('update', () => {
    it('should update entity', async () => {
      const entity = new TestEntity('Updated Name', 'test-id');
      const updatedDocument = {
        id: entity.id,
        name: entity.name,
        createdAt: entity.createdAt,
        updatedAt: entity.updatedAt,
      };
      (mockCollection.findOneAndUpdate as jest.Mock).mockResolvedValue(updatedDocument);

      const result = await repository.update(entity.id, entity);

      expect(mockCollection.findOneAndUpdate).toHaveBeenCalledWith(
        { id: entity.id },
        { $set: expect.objectContaining({ name: entity.name }) },
        { returnDocument: 'after' }
      );
      expect(result).toBeInstanceOf(TestEntity);
      expect(result?.name).toBe('Updated Name');
    });

    it('should return null when entity not found', async () => {
      const entity = new TestEntity('Updated Name', 'nonexistent-id');
      (mockCollection.findOneAndUpdate as jest.Mock).mockResolvedValue(null);

      const result = await repository.update(entity.id, entity);

      expect(result).toBeNull();
    });
  });

  describe('delete', () => {
    it('should delete entity by id', async () => {
      (mockCollection.deleteOne as jest.Mock).mockResolvedValue({ deletedCount: 1 });

      const result = await repository.delete('test-id');

      expect(mockCollection.deleteOne).toHaveBeenCalledWith({ id: 'test-id' });
      expect(result).toBe(true);
    });

    it('should return false when entity not found', async () => {
      (mockCollection.deleteOne as jest.Mock).mockResolvedValue({ deletedCount: 0 });

      const result = await repository.delete('nonexistent-id');

      expect(result).toBe(false);
    });
  });

  describe('count', () => {
    it('should return count of entities', async () => {
      (mockCollection.countDocuments as jest.Mock).mockResolvedValue(42);

      const result = await repository.count();

      expect(mockCollection.countDocuments).toHaveBeenCalled();
      expect(result).toBe(42);
    });
  });
});
