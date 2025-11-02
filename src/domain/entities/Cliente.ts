import { BaseEntity } from './BaseEntity';

export class Cliente extends BaseEntity {
  private _nome: string;
  private _email: string;
  private _telefone: string;

  constructor(
    nome: string,
    email: string,
    telefone: string,
    id?: string,
    createdAt?: Date,
    updatedAt?: Date
  ) {
    super(id, createdAt, updatedAt);
    this._nome = nome;
    this._email = email;
    this._telefone = telefone;
    this.validate();
  }

  get nome(): string {
    return this._nome;
  }
  get email(): string {
    return this._email;
  }
  get telefone(): string {
    return this._telefone;
  }

  public updateNome(nome: string): void {
    this._nome = nome;
    this.validate();
    this.touch();
  }

  public updateEmail(email: string): void {
    this._email = email;
    this.validate();
    this.touch();
  }

  public updateTelefone(telefone: string): void {
    this._telefone = telefone;
    this.validate();
    this.touch();
  }

  private validate(): void {
    if (!this._nome || this._nome.trim().length === 0) {
      throw new Error('Nome é obrigatório');
    }

    if (!this._email || !this.isValidEmail(this._email)) {
      throw new Error('Email inválido');
    }

    if (!this._telefone || this._telefone.trim().length === 0) {
      throw new Error('Telefone é obrigatório');
    }
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  public toObject(): Record<string, any> {
    return {
      id: this.id,
      nome: this._nome,
      email: this._email,
      telefone: this._telefone,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }

  public static fromObject(obj: any): Cliente {
    return new Cliente(
      obj.nome,
      obj.email,
      obj.telefone,
      obj.id,
      obj.createdAt,
      obj.updatedAt
    );
  }
}
