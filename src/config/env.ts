import { config } from 'dotenv';

config();

export const env = {
  // Server
  port: parseInt(process.env.PORT || '3000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',

  // MongoDB
  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/clientes_db',
  mongoDbName: process.env.MONGO_DB_NAME || 'clientes_db',

  // Redis
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
    password: process.env.REDIS_PASSWORD || undefined,
  },
  cacheTtl: parseInt(process.env.CACHE_TTL || '3600', 10),

  // Kafka
  kafka: {
    brokers: (process.env.KAFKA_BROKERS || 'localhost:9092').split(','),
    clientId: process.env.KAFKA_CLIENT_ID || 'cliente-service',
    groupId: process.env.KAFKA_GROUP_ID || 'cliente-consumer-group',
    topics: {
      clienteCreated: process.env.KAFKA_TOPIC_CLIENTE_CREATED || 'cliente.created',
      clienteUpdated: process.env.KAFKA_TOPIC_CLIENTE_UPDATED || 'cliente.updated',
    },
  },

  // Logging
  logLevel: process.env.LOG_LEVEL || 'info',
};
