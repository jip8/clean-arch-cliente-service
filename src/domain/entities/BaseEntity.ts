import { v4 as uuidv4 } from 'uuid';

export abstract class BaseEntity {
  public readonly id: string;
  public readonly createdAt: Date;
  public updatedAt: Date;

  constructor(id?: string, createdAt?: Date, updatedAt?: Date) {
    this.id = id || uuidv4();
    this.createdAt = createdAt || new Date();
    this.updatedAt = updatedAt || new Date();
  }

  protected touch(): void {
    this.updatedAt = new Date();
  }

  public equals(entity: BaseEntity): boolean {
    if (entity === null || entity === undefined) {
      return false;
    }

    if (!(entity instanceof BaseEntity)) {
      return false;
    }

    return this.id === entity.id;
  }

  public abstract toObject(): Record<string, any>;
}
