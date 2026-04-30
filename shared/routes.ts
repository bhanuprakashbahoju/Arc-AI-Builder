import { z } from 'zod';
import { insertServiceSchema, insertEdgeSchema, services, edges, analysisResults } from './schema';

// ============================================
// SHARED ERROR SCHEMAS
// ============================================
export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export type Service = typeof services.$inferSelect;
export type InsertService = z.infer<typeof insertServiceSchema>;
export type Edge = typeof edges.$inferSelect;
export type InsertEdge = z.infer<typeof insertEdgeSchema>;
export type AnalysisResult = typeof analysisResults.$inferSelect;

export type CreateServiceRequest = InsertService;
export type UpdateServiceRequest = Partial<InsertService>;
export type CreateEdgeRequest = InsertEdge;
export type UpdateEdgeRequest = Partial<InsertEdge>;

// ============================================
// API CONTRACT
// ============================================
export const api = {
  services: {
    list: {
      method: 'GET' as const,
      path: '/api/services' as const,
      input: z.object({
        environment: z.string().optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof services.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/services' as const,
      input: insertServiceSchema,
      responses: {
        201: z.custom<typeof services.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/services/:id' as const,
      input: insertServiceSchema.partial(),
      responses: {
        200: z.custom<typeof services.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/services/:id' as const,
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },
  edges: {
    list: {
      method: 'GET' as const,
      path: '/api/edges' as const,
      responses: {
        200: z.array(z.custom<typeof edges.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/edges' as const,
      input: insertEdgeSchema,
      responses: {
        201: z.custom<typeof edges.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/edges/:id' as const,
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },
  analysis: {
    run: {
      method: 'POST' as const,
      path: '/api/analyze' as const,
      input: z.object({
        environment: z.string(),
      }),
      responses: {
        200: z.custom<typeof analysisResults.$inferSelect>(),
        500: errorSchemas.internal,
      },
    },
    latest: {
      method: 'GET' as const,
      path: '/api/analyze/latest' as const,
      input: z.object({
        environment: z.string(),
      }).optional(),
      responses: {
        200: z.custom<typeof analysisResults.$inferSelect>().nullable(),
      },
    },
  },
  deploy: {
    compose: {
      method: 'GET' as const,
      path: '/api/deploy/compose' as const,
      input: z.object({
        environment: z.string().optional(),
      }).optional(),
      responses: {
        200: z.string(), // Returns YAML string
      },
    },
  },
};

// ============================================
// HELPER FUNCTIONS
// ============================================
export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
