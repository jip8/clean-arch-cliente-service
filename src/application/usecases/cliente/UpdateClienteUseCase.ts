import { Cliente } from '../../../domain/entities/Cliente';
import { IClienteRepository } from '../../../domain/repositories/IClienteRepository';
import { CacheService } from '../../services/CacheService';
import { MessageService } from '../../services/MessageService';
import { logger } from '../../../config/logger';

export class UpdateClienteUseCase {
  constructor(
    private clienteRepository: IClienteRepository,
    private cacheService: CacheService,
    private messageService: MessageService
  ) {}

  public async execute(
    id: string,
    input: UpdateClienteInput
  ): Promise<UpdateClienteOutput> {
    try {
      logger.info('Updating cliente', { id });

      const existingCliente = await this.clienteRepository.findById(id);
      if (!existingCliente) {
        throw new Error('Cliente não encontrado');
      }

      if (input.email && input.email !== existingCliente.email) {
        const emailExists = await this.clienteRepository.findByEmail(input.email);
        if (emailExists) {
          throw new Error('Email já cadastrado');
        }
      }

      if (input.nome) {
        existingCliente.updateNome(input.nome);
      }
      if (input.email) {
        existingCliente.updateEmail(input.email);
      }
      if (input.telefone) {
        existingCliente.updateTelefone(input.telefone);
      }

      const updatedCliente = await this.clienteRepository.update(id, existingCliente);

      if (!updatedCliente) {
        throw new Error('Erro ao atualizar cliente');
      }

      await this.cacheService.delete(`cliente:${id}`);
      await this.messageService.publishClienteUpdated(updatedCliente.toObject());

      logger.info('Cliente updated successfully', { id });

      return {
        id: updatedCliente.id,
        nome: updatedCliente.nome,
        email: updatedCliente.email,
        telefone: updatedCliente.telefone,
        createdAt: updatedCliente.createdAt,
        updatedAt: updatedCliente.updatedAt,
      };
    } catch (error) {
      logger.error('Error updating cliente:', error);
      throw error;
    }
  }
}

export interface UpdateClienteInput {
  nome?: string;
  email?: string;
  telefone?: string;
}

export interface UpdateClienteOutput {
  id: string;
  nome: string;
  email: string;
  telefone: string;
  createdAt: Date;
  updatedAt: Date;
}
