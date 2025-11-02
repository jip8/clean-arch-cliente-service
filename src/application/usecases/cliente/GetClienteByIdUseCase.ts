import { IClienteRepository } from '../../../domain/repositories/IClienteRepository';
import { CacheService } from '../../services/CacheService';
import { logger } from '../../../config/logger';

export class GetClienteByIdUseCase {
  constructor(
    private clienteRepository: IClienteRepository,
    private cacheService: CacheService
  ) {}

  public async execute(id: string): Promise<GetClienteOutput | null> {
    try {
      logger.info('Getting cliente by ID', { id });

      const cachedCliente = await this.cacheService.get<GetClienteOutput>(`cliente:${id}`);

      if (cachedCliente) {
        logger.info('Cliente found in cache', { id });
        return cachedCliente;
      }

      const cliente = await this.clienteRepository.findById(id);

      if (!cliente) {
        logger.info('Cliente not found', { id });
        return null;
      }

      const output: GetClienteOutput = {
        id: cliente.id,
        nome: cliente.nome,
        email: cliente.email,
        telefone: cliente.telefone,
        createdAt: cliente.createdAt,
        updatedAt: cliente.updatedAt,
      };

      await this.cacheService.set(`cliente:${id}`, output);

      logger.info('Cliente found in database', { id });
      return output;
    } catch (error) {
      logger.error('Error getting cliente:', error);
      throw error;
    }
  }
}

export interface GetClienteOutput {
  id: string;
  nome: string;
  email: string;
  telefone: string;
  createdAt: Date;
  updatedAt: Date;
}
