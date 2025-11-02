import { CreateClienteUseCase } from './CreateClienteUseCase';
import { IClienteRepository } from '../../../domain/repositories/IClienteRepository';
import { CacheService } from '../../services/CacheService';
import { MessageService } from '../../services/MessageService';
import { Cliente } from '../../../domain/entities/Cliente';

const mockClienteRepository: jest.Mocked<IClienteRepository> = {
  create: jest.fn(),
  update: jest.fn(),
  findById: jest.fn(),
  findAll: jest.fn(),
  delete: jest.fn(),
  count: jest.fn(),
  findByEmail: jest.fn(),
  findByNome: jest.fn(),
};

const mockCacheService: jest.Mocked<CacheService> = {
  set: jest.fn(),
  get: jest.fn(),
  delete: jest.fn(),
  deletePattern: jest.fn(),
  getOrSet: jest.fn(),
} as any;

const mockMessageService: jest.Mocked<MessageService> = {
  publishClienteCreated: jest.fn(),
  publishClienteUpdated: jest.fn(),
} as any;

jest.mock('../../../config/logger', () => ({
  logger: {
    info: jest.fn(),
    error: jest.fn(),
  },
}));

describe('CreateClienteUseCase', () => {
  let createClienteUseCase: CreateClienteUseCase;

  beforeEach(() => {
    createClienteUseCase = new CreateClienteUseCase(
      mockClienteRepository,
      mockCacheService,
      mockMessageService
    );
    jest.clearAllMocks();
  });

  describe('execute', () => {
    it('should create a new cliente successfully', async () => {
      const input = {
        nome: 'João Silva',
        email: 'joao@example.com',
        telefone: '11999999999',
      };

      mockClienteRepository.findByEmail.mockResolvedValue(null);
      mockClienteRepository.create.mockImplementation(async (cliente: Cliente) => cliente);

      const result = await createClienteUseCase.execute(input);

      expect(result).toMatchObject({
        nome: input.nome,
        email: input.email,
        telefone: input.telefone,
      });
      expect(result.id).toBeDefined();
      expect(result.createdAt).toBeInstanceOf(Date);
      expect(result.updatedAt).toBeInstanceOf(Date);

      expect(mockClienteRepository.findByEmail).toHaveBeenCalledWith(input.email);
      expect(mockClienteRepository.create).toHaveBeenCalled();
      expect(mockCacheService.set).toHaveBeenCalled();
      expect(mockMessageService.publishClienteCreated).toHaveBeenCalled();
    });

    it('should throw error when email already exists', async () => {
      const input = {
        nome: 'João Silva',
        email: 'joao@example.com',
        telefone: '11999999999',
      };

      const existingCliente = new Cliente(
        'Maria Silva',
        'joao@example.com',
        '11888888888'
      );

      mockClienteRepository.findByEmail.mockResolvedValue(existingCliente);

      await expect(createClienteUseCase.execute(input)).rejects.toThrow(
        'Email já cadastrado'
      );

      expect(mockClienteRepository.create).not.toHaveBeenCalled();
    });

    it('should throw error when nome is invalid', async () => {
      const input = {
        nome: '',
        email: 'joao@example.com',
        telefone: '11999999999',
      };

      mockClienteRepository.findByEmail.mockResolvedValue(null);

      await expect(createClienteUseCase.execute(input)).rejects.toThrow();
    });

    it('should throw error when email is invalid', async () => {
      const input = {
        nome: 'João Silva',
        email: 'invalid-email',
        telefone: '11999999999',
      };

      mockClienteRepository.findByEmail.mockResolvedValue(null);

      await expect(createClienteUseCase.execute(input)).rejects.toThrow();
    });
  });
});
