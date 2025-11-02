import { BaseEntity } from '../entities/BaseEntity';

export interface IBaseRepository<T extends BaseEntity> {
  create(entity: T): Promise<T>;
  update(id: string, entity: T): Promise<T | null>;
  findById(id: string): Promise<T | null>;
  findAll(): Promise<T[]>;
  delete(id: string): Promise<boolean>;
  count(): Promise<number>;
}
