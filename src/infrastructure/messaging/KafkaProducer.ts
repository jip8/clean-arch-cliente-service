import { Kafka, Producer, ProducerRecord } from 'kafkajs';
import { env } from '../../config/env';
import { logger } from '../../config/logger';

/**
 * Kafka Producer Manager
 * Singleton pattern for Kafka producer
 */
class KafkaProducer {
  private static instance: KafkaProducer;
  private producer: Producer | null = null;
  private kafka: Kafka;

  private constructor() {
    this.kafka = new Kafka({
      clientId: env.kafka.clientId,
      brokers: env.kafka.brokers,
      retry: {
        retries: 5,
        initialRetryTime: 300,
      },
    });
  }

  public static getInstance(): KafkaProducer {
    if (!KafkaProducer.instance) {
      KafkaProducer.instance = new KafkaProducer();
    }
    return KafkaProducer.instance;
  }

  public async connect(): Promise<void> {
    if (this.producer) {
      return;
    }

    try {
      this.producer = this.kafka.producer();
      await this.producer.connect();
      logger.info('Kafka Producer connected successfully');
    } catch (error) {
      logger.error('Kafka Producer connection error:', error);
      throw error;
    }
  }

  public async disconnect(): Promise<void> {
    if (this.producer) {
      await this.producer.disconnect();
      this.producer = null;
      logger.info('Kafka Producer disconnected');
    }
  }

  public async sendMessage(topic: string, message: any): Promise<void> {
    if (!this.producer) {
      throw new Error('Producer not connected. Call connect() first.');
    }

    try {
      const record: ProducerRecord = {
        topic,
        messages: [
          {
            value: JSON.stringify(message),
            timestamp: Date.now().toString(),
          },
        ],
      };

      await this.producer.send(record);
      logger.info(`Message sent to topic ${topic}`, { message });
    } catch (error) {
      logger.error(`Error sending message to topic ${topic}:`, error);
      throw error;
    }
  }

  public async sendBatch(topic: string, messages: any[]): Promise<void> {
    if (!this.producer) {
      throw new Error('Producer not connected. Call connect() first.');
    }

    try {
      const record: ProducerRecord = {
        topic,
        messages: messages.map(msg => ({
          value: JSON.stringify(msg),
          timestamp: Date.now().toString(),
        })),
      };

      await this.producer.send(record);
      logger.info(`Batch of ${messages.length} messages sent to topic ${topic}`);
    } catch (error) {
      logger.error(`Error sending batch to topic ${topic}:`, error);
      throw error;
    }
  }
}

export const kafkaProducer = KafkaProducer.getInstance();
