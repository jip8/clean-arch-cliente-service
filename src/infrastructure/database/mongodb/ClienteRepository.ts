import { Cliente } from '../../../domain/entities/Cliente';
import { IClienteRepository } from '../../../domain/repositories/IClienteRepository';
import { BaseRepository } from './BaseRepository';

export class ClienteRepository extends BaseRepository<Cliente> implements IClienteRepository {
  constructor() {
    super('clientes');
    this.initializeIndexes();
  }

  private async initializeIndexes(): Promise<void> {
    await this.createIndexes([
      { key: { id: 1 }, unique: true },
      { key: { email: 1 }, unique: true },
      { key: { nome: 1 } },
      { key: { createdAt: -1 } },
    ]);
  }

  protected toDocument(entity: Cliente): any {
    return {
      id: entity.id,
      nome: entity.nome,
      email: entity.email,
      telefone: entity.telefone,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }

  protected toEntity(document: any): Cliente {
    return new Cliente(
      document.nome,
      document.email,
      document.telefone,
      document.id,
      document.createdAt,
      document.updatedAt
    );
  }

  public async findByEmail(email: string): Promise<Cliente | null> {
    const document = await this.collection.findOne({ email });
    return document ? this.toEntity(document) : null;
  }

  public async findByNome(nome: string): Promise<Cliente[]> {
    const documents = await this.collection
      .find({ nome: { $regex: nome, $options: 'i' } })
      .toArray();
    return documents.map(doc => this.toEntity(doc));
  }
}
