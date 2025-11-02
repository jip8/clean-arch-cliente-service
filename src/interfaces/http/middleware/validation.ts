import Joi from 'joi';
import { Request, Response, NextFunction } from 'express';

export const validate = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message,
      }));

      res.status(400).json({
        status: 'error',
        message: 'Validation error',
        errors,
      });
      return;
    }

    req.body = value;
    next();
  };
};

export const createClienteSchema = Joi.object({
  nome: Joi.string().min(3).max(100).required().messages({
    'string.min': 'Nome deve ter no mínimo 3 caracteres',
    'string.max': 'Nome deve ter no máximo 100 caracteres',
    'any.required': 'Nome é obrigatório',
  }),
  email: Joi.string().email().required().messages({
    'string.email': 'Email inválido',
    'any.required': 'Email é obrigatório',
  }),
  telefone: Joi.string().min(10).max(15).required().messages({
    'string.min': 'Telefone deve ter no mínimo 10 caracteres',
    'string.max': 'Telefone deve ter no máximo 15 caracteres',
    'any.required': 'Telefone é obrigatório',
  }),
});

export const updateClienteSchema = Joi.object({
  nome: Joi.string().min(3).max(100).optional().messages({
    'string.min': 'Nome deve ter no mínimo 3 caracteres',
    'string.max': 'Nome deve ter no máximo 100 caracteres',
  }),
  email: Joi.string().email().optional().messages({
    'string.email': 'Email inválido',
  }),
  telefone: Joi.string().min(10).max(15).optional().messages({
    'string.min': 'Telefone deve ter no mínimo 10 caracteres',
    'string.max': 'Telefone deve ter no máximo 15 caracteres',
  }),
}).min(1);
