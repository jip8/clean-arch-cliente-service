import { IClienteRepository } from '../../../domain/repositories/IClienteRepository';
import { logger } from '../../../config/logger';

export class ListClientesUseCase {
  constructor(private clienteRepository: IClienteRepository) {}

  public async execute(): Promise<ListClientesOutput> {
    try {
      logger.info('Listing all clientes');

      const clientes = await this.clienteRepository.findAll();
      const total = clientes.length;

      const items = clientes.map(cliente => ({
        id: cliente.id,
        nome: cliente.nome,
        email: cliente.email,
        telefone: cliente.telefone,
        createdAt: cliente.createdAt,
        updatedAt: cliente.updatedAt,
      }));

      logger.info('Clientes listed successfully', { total });

      return { items, total };
    } catch (error) {
      logger.error('Error listing clientes:', error);
      throw error;
    }
  }
}

export interface ListClientesOutput {
  items: Array<{
    id: string;
    nome: string;
    email: string;
    telefone: string;
    createdAt: Date;
    updatedAt: Date;
  }>;
  total: number;
}
