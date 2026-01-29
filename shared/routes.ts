import { z } from 'zod';
import { 
  insertProfileSchema, 
  insertCourseSchema, 
  insertModuleSchema, 
  insertLessonSchema, 
  insertSubmissionSchema,
  courses, 
  modules, 
  lessons, 
  enrollments, 
  submissions, 
  evaluations,
  profiles
} from './schema';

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
  unauthorized: z.object({
    message: z.string(),
  }),
};

export const api = {
  // Profiles
  profiles: {
    get: {
      method: 'GET' as const,
      path: '/api/profiles/me',
      responses: {
        200: z.custom<typeof profiles.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/profiles/me',
      input: insertProfileSchema.partial(),
      responses: {
        200: z.custom<typeof profiles.$inferSelect>(),
        400: errorSchemas.validation,
      },
    }
  },

  // Courses
  courses: {
    list: {
      method: 'GET' as const,
      path: '/api/courses',
      input: z.object({
        search: z.string().optional(),
        category: z.string().optional(),
        level: z.string().optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof courses.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/courses/:id',
      responses: {
        200: z.custom<typeof courses.$inferSelect & { modules: (typeof modules.$inferSelect & { lessons: typeof lessons.$inferSelect[] })[] }>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/courses',
      input: insertCourseSchema,
      responses: {
        201: z.custom<typeof courses.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/courses/:id',
      input: insertCourseSchema.partial(),
      responses: {
        200: z.custom<typeof courses.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
  },

  // Modules & Lessons (Simplified for brevity, can be expanded)
  modules: {
    create: {
      method: 'POST' as const,
      path: '/api/courses/:courseId/modules',
      input: insertModuleSchema.omit({ courseId: true }),
      responses: {
        201: z.custom<typeof modules.$inferSelect>(),
      },
    }
  },
  lessons: {
    create: {
      method: 'POST' as const,
      path: '/api/modules/:moduleId/lessons',
      input: insertLessonSchema.omit({ moduleId: true }),
      responses: {
        201: z.custom<typeof lessons.$inferSelect>(),
      },
    }
  },

  // Enrollments
  enrollments: {
    enroll: {
      method: 'POST' as const,
      path: '/api/courses/:courseId/enroll',
      responses: {
        201: z.custom<typeof enrollments.$inferSelect>(),
        400: z.object({ message: z.string() }), // Already enrolled
      },
    },
    my: {
      method: 'GET' as const,
      path: '/api/my-courses',
      responses: {
        200: z.array(z.custom<typeof courses.$inferSelect & { progress: number }>()),
      },
    }
  },

  // Submissions & Evaluation
  submissions: {
    create: {
      method: 'POST' as const,
      path: '/api/lessons/:lessonId/submit',
      input: insertSubmissionSchema.omit({ userId: true, lessonId: true }),
      responses: {
        201: z.custom<typeof submissions.$inferSelect & { evaluation?: typeof evaluations.$inferSelect }>(),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/lessons/:lessonId/submission',
      responses: {
        200: z.custom<typeof submissions.$inferSelect & { evaluation?: typeof evaluations.$inferSelect }>(),
        404: errorSchemas.notFound,
      },
    }
  }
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
