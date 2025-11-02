import express, { Application, Request, Response } from 'express';
import { ClienteController } from './controllers/ClienteController';
import { createClienteRoutes } from './routes/clienteRoutes';
import { errorHandler } from './middleware/errorHandler';
import { setupSwagger } from './swagger';

export const createApp = (clienteController: ClienteController): Application => {
  const app = express();

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  app.get('/health', (req: Request, res: Response) => {
    res.status(200).json({
      status: 'success',
      message: 'Service is healthy',
      timestamp: new Date().toISOString(),
    });
  });

  setupSwagger(app);

  app.use('/api/clientes', createClienteRoutes(clienteController));

  app.use((req: Request, res: Response) => {
    res.status(404).json({
      status: 'error',
      message: 'Route not found',
    });
  });

  app.use(errorHandler);

  return app;
};
