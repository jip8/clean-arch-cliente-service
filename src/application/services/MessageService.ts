import { kafkaProducer } from '../../infrastructure/messaging/KafkaProducer';
import { env } from '../../config/env';
import { logger } from '../../config/logger';

export class MessageService {
  public async publishClienteCreated(clienteData: any): Promise<void> {
    try {
      const message = {
        eventType: 'CLIENTE_CREATED',
        timestamp: new Date().toISOString(),
        data: clienteData,
      };

      await kafkaProducer.sendMessage(
        env.kafka.topics.clienteCreated,
        message
      );

      logger.info('Cliente created event published', { clienteId: clienteData.id });
    } catch (error) {
      logger.error('Error publishing cliente created event:', error);
    }
  }

  public async publishClienteUpdated(clienteData: any): Promise<void> {
    try {
      const message = {
        eventType: 'CLIENTE_UPDATED',
        timestamp: new Date().toISOString(),
        data: clienteData,
      };

      await kafkaProducer.sendMessage(
        env.kafka.topics.clienteUpdated,
        message
      );

      logger.info('Cliente updated event published', { clienteId: clienteData.id });
    } catch (error) {
      logger.error('Error publishing cliente updated event:', error);
    }
  }
}
