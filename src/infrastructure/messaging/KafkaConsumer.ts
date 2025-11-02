import { Kafka, Consumer, EachMessagePayload } from 'kafkajs';
import { env } from '../../config/env';
import { logger } from '../../config/logger';

export class KafkaConsumer {
  private consumer: Consumer;
  private kafka: Kafka;

  constructor(groupId?: string) {
    this.kafka = new Kafka({
      clientId: env.kafka.clientId,
      brokers: env.kafka.brokers,
      retry: {
        retries: 5,
        initialRetryTime: 300,
      },
    });

    this.consumer = this.kafka.consumer({
      groupId: groupId || env.kafka.groupId,
    });
  }

  public async connect(): Promise<void> {
    try {
      await this.consumer.connect();
      logger.info('Kafka Consumer connected successfully');
    } catch (error) {
      logger.error('Kafka Consumer connection error:', error);
      throw error;
    }
  }

  public async disconnect(): Promise<void> {
    await this.consumer.disconnect();
    logger.info('Kafka Consumer disconnected');
  }

  public async subscribe(topics: string[]): Promise<void> {
    for (const topic of topics) {
      await this.consumer.subscribe({ topic, fromBeginning: true });
      logger.info(`Subscribed to topic: ${topic}`);
    }
  }

  public async consume(
    handler: (topic: string, message: any) => Promise<void>
  ): Promise<void> {
    await this.consumer.run({
      eachMessage: async ({ topic, partition, message }: EachMessagePayload) => {
        try {
          const messageValue = message.value?.toString();
          if (messageValue) {
            const parsedMessage = JSON.parse(messageValue);
            logger.info(`Received message from topic ${topic}:`, {
              partition,
              offset: message.offset,
            });
            await handler(topic, parsedMessage);
          }
        } catch (error) {
          logger.error(`Error processing message from topic ${topic}:`, error);
        }
      },
    });
  }
}
