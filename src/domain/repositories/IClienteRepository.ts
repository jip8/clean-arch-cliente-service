import { Cliente } from '../entities/Cliente';
import { IBaseRepository } from './IBaseRepository';

export interface IClienteRepository extends IBaseRepository<Cliente> {
  findByEmail(email: string): Promise<Cliente | null>;
  findByNome(nome: string): Promise<Cliente[]>;
}
