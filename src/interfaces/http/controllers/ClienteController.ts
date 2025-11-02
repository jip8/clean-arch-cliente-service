import { Request, Response } from 'express';
import { CreateClienteUseCase } from '../../../application/usecases/cliente/CreateClienteUseCase';
import { UpdateClienteUseCase } from '../../../application/usecases/cliente/UpdateClienteUseCase';
import { GetClienteByIdUseCase } from '../../../application/usecases/cliente/GetClienteByIdUseCase';
import { ListClientesUseCase } from '../../../application/usecases/cliente/ListClientesUseCase';
import { logger } from '../../../config/logger';

export class ClienteController {
  constructor(
    private createClienteUseCase: CreateClienteUseCase,
    private updateClienteUseCase: UpdateClienteUseCase,
    private getClienteByIdUseCase: GetClienteByIdUseCase,
    private listClientesUseCase: ListClientesUseCase
  ) {}

  public async create(req: Request, res: Response): Promise<void> {
    try {
      const { nome, email, telefone } = req.body;

      const cliente = await this.createClienteUseCase.execute({
        nome,
        email,
        telefone,
      });

      res.status(201).json({
        status: 'success',
        data: cliente,
      });
    } catch (error: any) {
      logger.error('Error in create cliente controller:', error);
      res.status(400).json({
        status: 'error',
        message: error.message || 'Error creating cliente',
      });
    }
  }

  public async update(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { nome, email, telefone } = req.body;

      const cliente = await this.updateClienteUseCase.execute(id, {
        nome,
        email,
        telefone,
      });

      res.status(200).json({
        status: 'success',
        data: cliente,
      });
    } catch (error: any) {
      logger.error('Error in update cliente controller:', error);

      if (error.message === 'Cliente não encontrado') {
        res.status(404).json({
          status: 'error',
          message: error.message,
        });
        return;
      }

      res.status(400).json({
        status: 'error',
        message: error.message || 'Error updating cliente',
      });
    }
  }

  public async getById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const cliente = await this.getClienteByIdUseCase.execute(id);

      if (!cliente) {
        res.status(404).json({
          status: 'error',
          message: 'Cliente não encontrado',
        });
        return;
      }

      res.status(200).json({
        status: 'success',
        data: cliente,
      });
    } catch (error: any) {
      logger.error('Error in get cliente by id controller:', error);
      res.status(500).json({
        status: 'error',
        message: 'Error fetching cliente',
      });
    }
  }

  public async list(req: Request, res: Response): Promise<void> {
    try {
      const result = await this.listClientesUseCase.execute();

      res.status(200).json({
        status: 'success',
        data: result.items,
        total: result.total,
      });
    } catch (error: any) {
      logger.error('Error in list clientes controller:', error);
      res.status(500).json({
        status: 'error',
        message: 'Error listing clientes',
      });
    }
  }
}
