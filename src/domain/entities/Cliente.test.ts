import { Cliente } from './Cliente';

describe('Cliente Entity', () => {
  describe('constructor', () => {
    it('should create a valid cliente', () => {
      const cliente = new Cliente(
        'João Silva',
        'joao@example.com',
        '11999999999'
      );

      expect(cliente.nome).toBe('João Silva');
      expect(cliente.email).toBe('joao@example.com');
      expect(cliente.telefone).toBe('11999999999');
      expect(cliente.id).toBeDefined();
      expect(cliente.createdAt).toBeInstanceOf(Date);
      expect(cliente.updatedAt).toBeInstanceOf(Date);
    });

    it('should throw error when nome is empty', () => {
      expect(() => {
        new Cliente('', 'joao@example.com', '11999999999');
      }).toThrow('Nome é obrigatório');
    });

    it('should throw error when email is invalid', () => {
      expect(() => {
        new Cliente('João Silva', 'invalid-email', '11999999999');
      }).toThrow('Email inválido');
    });

    it('should throw error when telefone is empty', () => {
      expect(() => {
        new Cliente('João Silva', 'joao@example.com', '');
      }).toThrow('Telefone é obrigatório');
    });
  });

  describe('updateNome', () => {
    it('should update nome successfully', () => {
      const cliente = new Cliente(
        'João Silva',
        'joao@example.com',
        '11999999999'
      );

      const oldUpdatedAt = cliente.updatedAt;

      setTimeout(() => {
        cliente.updateNome('João Santos');

        expect(cliente.nome).toBe('João Santos');
        expect(cliente.updatedAt.getTime()).toBeGreaterThanOrEqual(oldUpdatedAt.getTime());
      }, 10);
    });

    it('should throw error when updating to empty nome', () => {
      const cliente = new Cliente(
        'João Silva',
        'joao@example.com',
        '11999999999'
      );

      expect(() => {
        cliente.updateNome('');
      }).toThrow('Nome é obrigatório');
    });
  });

  describe('updateEmail', () => {
    it('should update email successfully', () => {
      const cliente = new Cliente(
        'João Silva',
        'joao@example.com',
        '11999999999'
      );

      cliente.updateEmail('joao.silva@example.com');

      expect(cliente.email).toBe('joao.silva@example.com');
    });

    it('should throw error when updating to invalid email', () => {
      const cliente = new Cliente(
        'João Silva',
        'joao@example.com',
        '11999999999'
      );

      expect(() => {
        cliente.updateEmail('invalid-email');
      }).toThrow('Email inválido');
    });
  });

  describe('updateTelefone', () => {
    it('should update telefone successfully', () => {
      const cliente = new Cliente(
        'João Silva',
        'joao@example.com',
        '11999999999'
      );

      cliente.updateTelefone('11888888888');

      expect(cliente.telefone).toBe('11888888888');
    });

    it('should throw error when updating to empty telefone', () => {
      const cliente = new Cliente(
        'João Silva',
        'joao@example.com',
        '11999999999'
      );

      expect(() => {
        cliente.updateTelefone('');
      }).toThrow('Telefone é obrigatório');
    });
  });

  describe('toObject', () => {
    it('should convert cliente to plain object', () => {
      const cliente = new Cliente(
        'João Silva',
        'joao@example.com',
        '11999999999'
      );

      const obj = cliente.toObject();

      expect(obj).toEqual({
        id: cliente.id,
        nome: 'João Silva',
        email: 'joao@example.com',
        telefone: '11999999999',
        createdAt: cliente.createdAt,
        updatedAt: cliente.updatedAt,
      });
    });
  });

  describe('fromObject', () => {
    it('should create cliente from plain object', () => {
      const obj = {
        id: 'test-id',
        nome: 'João Silva',
        email: 'joao@example.com',
        telefone: '11999999999',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const cliente = Cliente.fromObject(obj);

      expect(cliente.id).toBe(obj.id);
      expect(cliente.nome).toBe(obj.nome);
      expect(cliente.email).toBe(obj.email);
      expect(cliente.telefone).toBe(obj.telefone);
    });
  });

  describe('equals', () => {
    it('should return true for clientes with same id', () => {
      const id = 'test-id';
      const cliente1 = new Cliente(
        'João Silva',
        'joao@example.com',
        '11999999999',
        id
      );
      const cliente2 = new Cliente(
        'Maria Silva',
        'maria@example.com',
        '11888888888',
        id
      );

      expect(cliente1.equals(cliente2)).toBe(true);
    });

    it('should return false for clientes with different id', () => {
      const cliente1 = new Cliente(
        'João Silva',
        'joao@example.com',
        '11999999999'
      );
      const cliente2 = new Cliente(
        'Maria Silva',
        'maria@example.com',
        '11888888888'
      );

      expect(cliente1.equals(cliente2)).toBe(false);
    });
  });
});
