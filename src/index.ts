import { env } from './config/env';
import { logger } from './config/logger';
import { mongoConnection } from './infrastructure/database/mongodb/connection';
import { redisClient } from './infrastructure/cache/RedisClient';
import { kafkaProducer } from './infrastructure/messaging/KafkaProducer';
import { ClienteRepository } from './infrastructure/database/mongodb/ClienteRepository';
import { CacheService } from './application/services/CacheService';
import { MessageService } from './application/services/MessageService';
import { CreateClienteUseCase } from './application/usecases/cliente/CreateClienteUseCase';
import { UpdateClienteUseCase } from './application/usecases/cliente/UpdateClienteUseCase';
import { GetClienteByIdUseCase } from './application/usecases/cliente/GetClienteByIdUseCase';
import { ListClientesUseCase } from './application/usecases/cliente/ListClientesUseCase';
import { ClienteController } from './interfaces/http/controllers/ClienteController';
import { ClienteConsumer } from './interfaces/consumers/ClienteConsumer';
import { createApp } from './interfaces/http/app';

class Application {
  private clienteConsumer?: ClienteConsumer;

  public async start(): Promise<void> {
    try {
      logger.info('Starting application...');

      await this.connectInfrastructure();

      const dependencies = this.setupDependencies();

      await this.startHttpServer(dependencies.clienteController);

      await this.startConsumer();

      logger.info('Application started successfully');
    } catch (error) {
      logger.error('Failed to start application:', error);
      await this.shutdown();
      process.exit(1);
    }
  }

  private async connectInfrastructure(): Promise<void> {
    logger.info('Connecting to infrastructure services...');

    await mongoConnection.connect();
    await redisClient.connect();
    await kafkaProducer.connect();

    logger.info('All infrastructure services connected');
  }

  private setupDependencies() {
    logger.info('Setting up dependencies...');

    const clienteRepository = new ClienteRepository();

    const cacheService = new CacheService('cliente-service');
    const messageService = new MessageService();

    const createClienteUseCase = new CreateClienteUseCase(
      clienteRepository,
      cacheService,
      messageService
    );
    const updateClienteUseCase = new UpdateClienteUseCase(
      clienteRepository,
      cacheService,
      messageService
    );
    const getClienteByIdUseCase = new GetClienteByIdUseCase(
      clienteRepository,
      cacheService
    );
    const listClientesUseCase = new ListClientesUseCase(clienteRepository);

    const clienteController = new ClienteController(
      createClienteUseCase,
      updateClienteUseCase,
      getClienteByIdUseCase,
      listClientesUseCase
    );

    logger.info('Dependencies setup complete');

    return { clienteController };
  }

  private async startHttpServer(clienteController: ClienteController): Promise<void> {
    const app = createApp(clienteController);

    app.listen(env.port, () => {
      logger.info(`HTTP Server running on port ${env.port}`);
      logger.info(`Environment: ${env.nodeEnv}`);
      logger.info(`Health check: http://localhost:${env.port}/health`);
      logger.info(`API Base URL: http://localhost:${env.port}/api`);
      logger.info(`API Documentation: http://localhost:${env.port}/api-docs`);
    });
  }

  private async startConsumer(): Promise<void> {
    this.clienteConsumer = new ClienteConsumer();
    await this.clienteConsumer.start();
  }

  public async shutdown(): Promise<void> {
    logger.info('Shutting down application...');

    try {
      if (this.clienteConsumer) {
        await this.clienteConsumer.stop();
      }

      await kafkaProducer.disconnect();
      await redisClient.disconnect();
      await mongoConnection.disconnect();

      logger.info('Application shutdown complete');
    } catch (error) {
      logger.error('Error during shutdown:', error);
    }
  }
}

const app = new Application();

process.on('SIGTERM', async () => {
  logger.info('SIGTERM received');
  await app.shutdown();
  process.exit(0);
});

process.on('SIGINT', async () => {
  logger.info('SIGINT received');
  await app.shutdown();
  process.exit(0);
});

app.start();
