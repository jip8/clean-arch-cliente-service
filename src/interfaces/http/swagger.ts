import swaggerUi from 'swagger-ui-express';
import { Application } from 'express';
import { logger } from '../../config/logger';
import * as fs from 'fs';
import * as path from 'path';

export const setupSwagger = (app: Application): void => {
  try {
    let swaggerDocument: any;
    const jsonPath = path.join(__dirname, '../../../api/swagger/swagger.json');

    logger.info(`Attempting to load Swagger from: ${jsonPath}`);

    if (fs.existsSync(jsonPath)) {
      const swaggerFile = fs.readFileSync(jsonPath, 'utf8');
      swaggerDocument = JSON.parse(swaggerFile);
      logger.info('Swagger JSON loaded successfully');
    } else {
      logger.warn(`Swagger file not found at ${jsonPath}`);

      swaggerDocument = {
        openapi: '3.0.3',
        info: {
          title: 'Cliente Service API',
          version: '1.0.0',
          description: 'API para gerenciamento de clientes'
        },
        servers: [{ url: 'http://localhost:3000' }],
        paths: {}
      };

      logger.info('Using fallback Swagger documentation');
    }

    const options = {
      customCss: '.swagger-ui .topbar { display: none }',
      customSiteTitle: 'Cliente Service API Documentation',
      swaggerOptions: {
        persistAuthorization: true,
      }
    };

    app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument, options));

    logger.info('Swagger UI configured at /api-docs');
  } catch (error) {
    logger.error('Failed to load Swagger documentation:', error);

    app.get('/api-docs', (req, res) => {
      res.status(500).send(`
        <html>
          <head><title>Swagger Error</title></head>
          <body>
            <h1>Swagger Documentation Error</h1>
            <p>Unable to load API documentation: ${error}</p>
            <p>Check server logs for more details.</p>
          </body>
        </html>
      `);
    });
  }
};
