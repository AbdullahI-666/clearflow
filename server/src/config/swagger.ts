import swaggerJsdoc from 'swagger-jsdoc';
import { env } from './env.js';
import { openApiPaths } from './openapi.js';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'ClearFlow API',
      version: '1.0.0',
      description: 'API documentation for ClearFlow Facility Management System (core operational routes documented statically; see server/src/routes for all 145 handlers).',
    },
    servers: [
      {
        url: `http://localhost:${env.PORT}`,
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
    paths: openApiPaths,
  },
  apis: ['./src/routes/*.ts', './src/routes/*.js'],
};

export const swaggerSpec = swaggerJsdoc(options);
