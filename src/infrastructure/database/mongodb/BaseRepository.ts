import { Collection, Db, ObjectId } from 'mongodb';
import { BaseEntity } from '../../../domain/entities/BaseEntity';
import { IBaseRepository } from '../../../domain/repositories/IBaseRepository';
import { mongoConnection } from './connection';

export abstract class BaseRepository<T extends BaseEntity> implements IBaseRepository<T> {
  protected collection: Collection;

  constructor(collectionName: string) {
    const db: Db = mongoConnection.getDb();
    this.collection = db.collection(collectionName);
  }

  protected abstract toDocument(entity: T): any;
  protected abstract toEntity(document: any): T;

  public async create(entity: T): Promise<T> {
    const document = this.toDocument(entity);
    await this.collection.insertOne(document);
    return entity;
  }

  public async update(id: string, entity: T): Promise<T | null> {
    const document = this.toDocument(entity);
    const { id: _, ...updateData } = document;

    const result = await this.collection.findOneAndUpdate(
      { id },
      { $set: updateData },
      { returnDocument: 'after' }
    );

    return result ? this.toEntity(result) : null;
  }

  public async findById(id: string): Promise<T | null> {
    const document = await this.collection.findOne({ id });
    return document ? this.toEntity(document) : null;
  }

  public async findAll(): Promise<T[]> {
    const documents = await this.collection.find().toArray();
    return documents.map(doc => this.toEntity(doc));
  }

  public async delete(id: string): Promise<boolean> {
    const result = await this.collection.deleteOne({ id });
    return result.deletedCount > 0;
  }

  public async count(): Promise<number> {
    return await this.collection.countDocuments();
  }

  protected async createIndexes(indexes: any[]): Promise<void> {
    if (indexes.length > 0) {
      await this.collection.createIndexes(indexes);
    }
  }
}
