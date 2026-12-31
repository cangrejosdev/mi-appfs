export function buildOpenApiSpec(apiPrefix: string): Record<string, unknown> {
  const normalizedPrefix = apiPrefix.replace(/\/+$/, '') || '/api';

  return {
    openapi: '3.0.3',
    info: {
      title: 'Mi App FS API',
      version: '1.0.0',
      description:
        'API de gestión de Tareas (Tasks) e Items construida con Software Factory Golden Path.'
    },
    servers: [
      {
        url: normalizedPrefix,
        description: 'API base path'
      }
    ],
    tags: [
      { name: 'Health', description: 'Estado de la API y conectividad a SQL Server' },
      { name: 'Tasks', description: 'Gestión de tareas con prioridad, estado, fecha límite y filtros' },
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
      '/tasks': {
        get: {
          tags: ['Tasks'],
          summary: 'Lista tareas con filtros opcionales',
          parameters: [
            {
              name: 'status',
              in: 'query',
              required: false,
              schema: { type: 'string', enum: ['todo', 'in_progress', 'done'] }
            },
            {
              name: 'priority',
              in: 'query',
              required: false,
              schema: { type: 'string', enum: ['low', 'medium', 'high'] }
            },
            {
              name: 'search',
              in: 'query',
              required: false,
              schema: { type: 'string', maxLength: 150 }
            }
          ],
          responses: {
            '200': {
              description: 'Listado de tareas',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ApiResponseTaskList' }
                }
              }
            }
          }
        },
        post: {
          tags: ['Tasks'],
          summary: 'Crea una nueva tarea',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/CreateTaskDto' }
              }
            }
          },
          responses: {
            '201': {
              description: 'Tarea creada',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ApiResponseTask' }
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
      '/tasks/{id}': {
        get: {
          tags: ['Tasks'],
          summary: 'Obtiene una tarea por ID',
          parameters: [{ $ref: '#/components/parameters/ResourceId' }],
          responses: {
            '200': {
              description: 'Tarea encontrada',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ApiResponseTask' }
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
              description: 'Tarea no encontrada',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ErrorResponse' }
                }
              }
            }
          }
        },
        put: {
          tags: ['Tasks'],
          summary: 'Actualiza una tarea existente',
          parameters: [{ $ref: '#/components/parameters/ResourceId' }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/UpdateTaskDto' }
              }
            }
          },
          responses: {
            '200': {
              description: 'Tarea actualizada',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ApiResponseTask' }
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
              description: 'Tarea no encontrada',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ErrorResponse' }
                }
              }
            }
          }
        },
        delete: {
          tags: ['Tasks'],
          summary: 'Elimina una tarea por ID',
          parameters: [{ $ref: '#/components/parameters/ResourceId' }],
          responses: {
            '200': {
              description: 'Tarea eliminada',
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
              description: 'Tarea no encontrada',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ErrorResponse' }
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
          parameters: [{ $ref: '#/components/parameters/ResourceId' }],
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
          parameters: [{ $ref: '#/components/parameters/ResourceId' }],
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
          parameters: [{ $ref: '#/components/parameters/ResourceId' }],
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
        ResourceId: {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer', minimum: 1 },
          description: 'Identificador numérico positivo del recurso'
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
        Task: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            title: { type: 'string', maxLength: 150, example: 'Preparar despliegue a staging' },
            description: { type: 'string', maxLength: 1000, nullable: true },
            priority: { type: 'string', enum: ['low', 'medium', 'high'] },
            status: { type: 'string', enum: ['todo', 'in_progress', 'done'] },
            dueDate: { type: 'string', format: 'date', nullable: true, example: '2027-01-15' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' }
          },
          required: ['id', 'title', 'description', 'priority', 'status', 'dueDate', 'createdAt', 'updatedAt']
        },
        CreateTaskDto: {
          type: 'object',
          properties: {
            title: { type: 'string', minLength: 1, maxLength: 150 },
            description: { type: 'string', maxLength: 1000, nullable: true },
            priority: { type: 'string', enum: ['low', 'medium', 'high'], default: 'medium' },
            status: { type: 'string', enum: ['todo', 'in_progress', 'done'], default: 'todo' },
            dueDate: { type: 'string', format: 'date', nullable: true }
          },
          required: ['title']
        },
        UpdateTaskDto: {
          type: 'object',
          properties: {
            title: { type: 'string', minLength: 1, maxLength: 150 },
            description: { type: 'string', maxLength: 1000, nullable: true },
            priority: { type: 'string', enum: ['low', 'medium', 'high'] },
            status: { type: 'string', enum: ['todo', 'in_progress', 'done'] },
            dueDate: { type: 'string', format: 'date', nullable: true }
          }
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
        ApiResponseTask: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            data: { $ref: '#/components/schemas/Task' },
            error: { type: 'string', nullable: true, example: null }
          },
          required: ['success', 'data', 'error']
        },
        ApiResponseTaskList: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            data: { type: 'array', items: { $ref: '#/components/schemas/Task' } },
            error: { type: 'string', nullable: true, example: null }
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
            error: { type: 'string', example: 'Task with id 99 not found' }
          },
          required: ['success', 'data', 'error']
        }
      }
    }
  };
}
