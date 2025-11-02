import { Cliente } from '../../../domain/entities/Cliente';
import { IClienteRepository } from '../../../domain/repositories/IClienteRepository';
import { CacheService } from '../../services/CacheService';
import { MessageService } from '../../services/MessageService';
import { logger } from '../../../config/logger';

export class CreateClienteUseCase {
  constructor(
    private clienteRepository: IClienteRepository,
    private cacheService: CacheService,
    private messageService: MessageService
  ) {}

  public async execute(input: CreateClienteInput): Promise<CreateClienteOutput> {
    try {
      logger.info('Creating new cliente', { email: input.email });

      const existingCliente = await this.clienteRepository.findByEmail(input.email);
      if (existingCliente) {
        throw new Error('Email já cadastrado');
      }

      const cliente = new Cliente(
        input.nome,
        input.email,
        input.telefone
      );

      const savedCliente = await this.clienteRepository.create(cliente);

      await this.cacheService.set(`cliente:${savedCliente.id}`, savedCliente.toObject());
      await this.messageService.publishClienteCreated(savedCliente.toObject());

      logger.info('Cliente created successfully', { id: savedCliente.id });

      return {
        id: savedCliente.id,
        nome: savedCliente.nome,
        email: savedCliente.email,
        telefone: savedCliente.telefone,
        createdAt: savedCliente.createdAt,
        updatedAt: savedCliente.updatedAt,
      };
    } catch (error) {
      logger.error('Error creating cliente:', error);
      throw error;
    }
  }
}

export interface CreateClienteInput {
  nome: string;
  email: string;
  telefone: string;
}

export interface CreateClienteOutput {
  id: string;
  nome: string;
  email: string;
  telefone: string;
  createdAt: Date;
  updatedAt: Date;
}
