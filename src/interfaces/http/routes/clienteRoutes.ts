import { Router } from 'express';
import { ClienteController } from '../controllers/ClienteController';
import { asyncHandler } from '../middleware/errorHandler';
import { validate, createClienteSchema, updateClienteSchema } from '../middleware/validation';

export const createClienteRoutes = (clienteController: ClienteController): Router => {
  const router = Router();

  router.post(
    '/',
    validate(createClienteSchema),
    asyncHandler((req, res) => clienteController.create(req, res))
  );

  router.get(
    '/',
    asyncHandler((req, res) => clienteController.list(req, res))
  );

  router.get(
    '/:id',
    asyncHandler((req, res) => clienteController.getById(req, res))
  );

  router.put(
    '/:id',
    validate(updateClienteSchema),
    asyncHandler((req, res) => clienteController.update(req, res))
  );

  return router;
};
