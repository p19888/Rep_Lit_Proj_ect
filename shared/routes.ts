import { z } from 'zod';
import { insertUserSchema, insertMedicalRecordSchema, users, medicalRecords, loginSchema } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

// Response schema for User without password
const userResponseSchema = z.object({
  id: z.number(),
  username: z.string(),
  name: z.string(),
  role: z.string(),
  requirePasswordChange: z.boolean(),
  medicalThreshold: z.number(),
  deductedAmount: z.number().optional().default(0),
  totalSpent: z.number().optional(),
  email: z.string().nullable().optional(),
  thresholdNotified: z.boolean().optional(),
});

const medicalRecordResponseSchema = z.custom<typeof medicalRecords.$inferSelect>();

export const api = {
  auth: {
    login: {
      method: 'POST' as const,
      path: '/api/auth/login' as const,
      input: loginSchema,
      responses: {
        200: userResponseSchema,
        401: errorSchemas.unauthorized,
      },
    },
    logout: {
      method: 'POST' as const,
      path: '/api/auth/logout' as const,
      responses: {
        200: z.object({ message: z.string() }),
      },
    },
    me: {
      method: 'GET' as const,
      path: '/api/auth/me' as const,
      responses: {
        200: userResponseSchema,
        401: errorSchemas.unauthorized,
      },
    },
    changePassword: {
      method: 'POST' as const,
      path: '/api/auth/change-password' as const,
      input: z.object({ password: z.string().min(6) }),
      responses: {
        200: userResponseSchema,
        401: errorSchemas.unauthorized,
      },
    },
    updateProfile: {
      method: 'POST' as const,
      path: '/api/auth/update-profile' as const,
      input: z.object({
        currentPassword: z.string().min(1),
        newUsername: z.string().min(3).optional(),
        newPassword: z.string().min(6).optional(),
      }),
      responses: {
        200: userResponseSchema,
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    setSecurityQuestion: {
      method: 'POST' as const,
      path: '/api/auth/set-security' as const,
      input: z.object({
        question: z.string().min(1),
        answer: z.string().min(1),
      }),
      responses: {
        200: userResponseSchema,
        401: errorSchemas.unauthorized,
      },
    },
    getSecurityQuestion: {
      method: 'GET' as const,
      path: '/api/auth/security-question' as const,
      responses: {
        200: z.object({ question: z.string().nullable() }),
        404: errorSchemas.notFound,
      },
    },
    resetPassword: {
      method: 'POST' as const,
      path: '/api/auth/reset-password' as const,
      input: z.object({
        username: z.string().min(1),
        securityAnswer: z.string().min(1),
        newPassword: z.string().min(6),
      }),
      responses: {
        200: z.object({ message: z.string() }),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
  },
  employees: {
    list: {
      method: 'GET' as const,
      path: '/api/employees' as const,
      responses: {
        200: z.array(userResponseSchema),
        401: errorSchemas.unauthorized,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/employees/:id' as const,
      responses: {
        200: userResponseSchema,
        401: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/employees' as const,
      input: insertUserSchema.omit({ role: true, requirePasswordChange: true }),
      responses: {
        201: userResponseSchema,
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/employees/:id' as const,
      input: z.object({
        name: z.string().min(1).optional(),
        username: z.string().min(3).optional(),
        medicalThreshold: z.number().int().min(0).optional(),
      }),
      responses: {
        200: userResponseSchema,
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/employees/:id' as const,
      responses: {
        200: z.object({ message: z.string() }),
        401: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      },
    },
    recordDeduction: {
      method: 'POST' as const,
      path: '/api/employees/:id/deduction' as const,
      input: z.object({ amount: z.number().int().min(1) }),
      responses: {
        200: userResponseSchema,
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      },
    },
  },
  salaryDeductions: {
    listByEmployee: {
      method: 'GET' as const,
      path: '/api/employees/:employeeId/deductions' as const,
      responses: {
        200: z.array(z.object({
          id: z.number(),
          employeeId: z.number(),
          amount: z.number(),
          deductionMonth: z.string(),
          note: z.string().nullable(),
          createdAt: z.string().or(z.date()),
        })),
        401: errorSchemas.unauthorized,
      },
    },
  },
  medicalRecords: {
    update: {
      method: 'PATCH' as const,
      path: '/api/medical-records/:id' as const,
      input: z.object({
        description: z.string().min(1).optional(),
        amount: z.number().int().min(0).optional(),
        visitDate: z.string().optional(),
      }),
      responses: {
        200: medicalRecordResponseSchema,
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      },
    },
    listByEmployee: {
      method: 'GET' as const,
      path: '/api/employees/:employeeId/medical-records' as const,
      responses: {
        200: z.array(medicalRecordResponseSchema),
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/employees/:employeeId/medical-records' as const,
      input: insertMedicalRecordSchema.omit({ employeeId: true }),
      responses: {
        201: medicalRecordResponseSchema,
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/medical-records/:id' as const,
      responses: {
        200: z.object({ message: z.string() }),
        401: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      },
    },
  },
};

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

export type UserResponse = z.infer<typeof userResponseSchema>;
export type MedicalRecordResponse = z.infer<typeof medicalRecordResponseSchema>;
