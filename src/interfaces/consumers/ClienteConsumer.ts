import { KafkaConsumer } from '../../infrastructure/messaging/KafkaConsumer';
import { env } from '../../config/env';
import { logger } from '../../config/logger';

export class ClienteConsumer {
  private consumer: KafkaConsumer;

  constructor() {
    this.consumer = new KafkaConsumer();
  }

  public async start(): Promise<void> {
    try {
      await this.consumer.connect();

      await this.consumer.subscribe([
        env.kafka.topics.clienteCreated,
        env.kafka.topics.clienteUpdated,
      ]);

      logger.info('Cliente consumer started');

      await this.consumer.consume(this.handleMessage.bind(this));
    } catch (error) {
      logger.error('Error starting cliente consumer:', error);
      throw error;
    }
  }

  public async stop(): Promise<void> {
    await this.consumer.disconnect();
  }

  private async handleMessage(topic: string, message: any): Promise<void> {
    try {
      logger.info(`Processing message from topic ${topic}:`, message);

      switch (topic) {
        case env.kafka.topics.clienteCreated:
          await this.handleClienteCreated(message);
          break;
        case env.kafka.topics.clienteUpdated:
          await this.handleClienteUpdated(message);
          break;
        default:
          logger.warn(`Unknown topic: ${topic}`);
      }
    } catch (error) {
      logger.error('Error handling message:', error);
    }
  }

  private async handleClienteCreated(message: any): Promise<void> {
    logger.info('Cliente created event processed', {
      eventType: message.eventType,
      clienteId: message.data?.id,
      timestamp: message.timestamp,
    });

    console.log('='.repeat(50));
    console.log('NEW CLIENTE CREATED!');
    console.log(`ID: ${message.data?.id}`);
    console.log(`Nome: ${message.data?.nome}`);
    console.log(`Email: ${message.data?.email}`);
    console.log(`Telefone: ${message.data?.telefone}`);
    console.log('='.repeat(50));
  }

  private async handleClienteUpdated(message: any): Promise<void> {
    logger.info('Cliente updated event processed', {
      eventType: message.eventType,
      clienteId: message.data?.id,
      timestamp: message.timestamp,
    });

    console.log('='.repeat(50));
    console.log('CLIENTE UPDATED!');
    console.log(`ID: ${message.data?.id}`);
    console.log(`Nome: ${message.data?.nome}`);
    console.log(`Email: ${message.data?.email}`);
    console.log(`Telefone: ${message.data?.telefone}`);
    console.log('='.repeat(50));
  }
}
