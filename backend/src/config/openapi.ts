export function buildOpenApiSpec(apiPrefix: string): Record<string, unknown> {
  const normalizedPrefix = apiPrefix.replace(/\/+$/, '') || '/api';

  return {
    openapi: '3.0.3',
    info: {
      title: 'Software Factory API',
      version: '1.0.0',
      description:
        'API de referencia (Node.js + TypeScript + SQL Server) con respuesta JSON estandarizada.'
    },
    servers: [
      {
        url: normalizedPrefix,
        description: 'API base path'
      }
    ],
    tags: [
      { name: 'Health', description: 'Estado de la API y conectividad a SQL Server' },
      { name: 'Items', description: 'CRUD de referencia para la entidad Items' }
    ],
    paths: {
      '/health': {
        get: {
          tags: ['Health'],
          summary: 'Verifica el estado del servicio y la base de datos',
          responses: {
            '200': {
              description: 'Servicio y base de datos operativos',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ApiResponseHealth' }
                }
              }
            },
            '503': {
              description: 'Base de datos no disponible (servicio degradado)',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ApiResponseHealth' }
                }
              }
            }
          }
        }
      },
      '/items': {
        get: {
          tags: ['Items'],
          summary: 'Lista todos los items',
          responses: {
            '200': {
              description: 'Listado de items',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ApiResponseItemList' }
                }
              }
            }
          }
        },
        post: {
          tags: ['Items'],
          summary: 'Crea un nuevo item',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/CreateItemDto' }
              }
            }
          },
          responses: {
            '201': {
              description: 'Item creado',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ApiResponseItem' }
                }
              }
            },
            '400': {
              description: 'Payload inválido',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ErrorResponse' }
                }
              }
            }
          }
        }
      },
      '/items/{id}': {
        get: {
          tags: ['Items'],
          summary: 'Obtiene un item por ID',
          parameters: [{ $ref: '#/components/parameters/ItemId' }],
          responses: {
            '200': {
              description: 'Item encontrado',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ApiResponseItem' }
                }
              }
            },
            '400': {
              description: 'ID inválido',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ErrorResponse' }
                }
              }
            },
            '404': {
              description: 'Item no encontrado',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ErrorResponse' }
                }
              }
            }
          }
        },
        put: {
          tags: ['Items'],
          summary: 'Actualiza un item existente',
          parameters: [{ $ref: '#/components/parameters/ItemId' }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/UpdateItemDto' }
              }
            }
          },
          responses: {
            '200': {
              description: 'Item actualizado',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ApiResponseItem' }
                }
              }
            },
            '400': {
              description: 'ID o payload inválido',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ErrorResponse' }
                }
              }
            },
            '404': {
              description: 'Item no encontrado',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ErrorResponse' }
                }
              }
            }
          }
        },
        delete: {
          tags: ['Items'],
          summary: 'Elimina un item por ID',
          parameters: [{ $ref: '#/components/parameters/ItemId' }],
          responses: {
            '200': {
              description: 'Item eliminado',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ApiResponseDeleted' }
                }
              }
            },
            '400': {
              description: 'ID inválido',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ErrorResponse' }
                }
              }
            },
            '404': {
              description: 'Item no encontrado',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ErrorResponse' }
                }
              }
            }
          }
        }
      }
    },
    components: {
      parameters: {
        ItemId: {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', minimum: 1 },
          description: 'Identificador numérico positivo del item'
        }
      },
      schemas: {
        HealthStatus: {
          type: 'object',
          properties: {
            status: { type: 'string', enum: ['ok', 'degraded'] },
            service: { type: 'string', example: 'software-factory-backend' },
            database: { type: 'string', enum: ['connected', 'disconnected'] },
            timestamp: { type: 'string', format: 'date-time' }
          },
          required: ['status', 'service', 'database', 'timestamp']
        },
        Item: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            name: { type: 'string', maxLength: 120, example: 'Configurar CI' },
            description: { type: 'string', maxLength: 500, nullable: true },
            status: { type: 'string', enum: ['active', 'inactive'] },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' }
          },
          required: ['id', 'name', 'description', 'status', 'createdAt', 'updatedAt']
        },
        CreateItemDto: {
          type: 'object',
          properties: {
            name: { type: 'string', minLength: 1, maxLength: 120 },
            description: { type: 'string', maxLength: 500, nullable: true },
            status: { type: 'string', enum: ['active', 'inactive'], default: 'active' }
          },
          required: ['name']
        },
        UpdateItemDto: {
          type: 'object',
          properties: {
            name: { type: 'string', minLength: 1, maxLength: 120 },
            description: { type: 'string', maxLength: 500, nullable: true },
            status: { type: 'string', enum: ['active', 'inactive'] }
          }
        },
        ApiResponseHealth: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: { $ref: '#/components/schemas/HealthStatus' },
            error: { type: 'string', nullable: true }
          },
          required: ['success', 'data', 'error']
        },
        ApiResponseItem: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            data: { $ref: '#/components/schemas/Item' },
            error: { type: 'string', nullable: true, example: null }
          },
          required: ['success', 'data', 'error']
        },
        ApiResponseItemList: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            data: { type: 'array', items: { $ref: '#/components/schemas/Item' } },
            error: { type: 'string', nullable: true, example: null }
          },
          required: ['success', 'data', 'error']
        },
        ApiResponseDeleted: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            data: {
              type: 'object',
              properties: {
                deleted: { type: 'boolean', example: true },
                id: { type: 'integer', example: 1 }
              },
              required: ['deleted', 'id']
            },
            error: { type: 'string', nullable: true, example: null }
          },
          required: ['success', 'data', 'error']
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            data: { nullable: true, example: null },
            error: { type: 'string', example: 'Item with id 99 not found' }
          },
          required: ['success', 'data', 'error']
        }
      }
    }
  };
}
