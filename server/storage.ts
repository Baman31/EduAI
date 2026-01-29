import { db } from "./db";
import { 
  profiles, courses, modules, lessons, enrollments, submissions, evaluations,
  type Profile, type InsertProfile,
  type Course, type InsertCourse, type CourseWithModules,
  type Module, type InsertModule,
  type Lesson, type InsertLesson,
  type Enrollment, type InsertEnrollment,
  type Submission, type InsertSubmission,
  type Evaluation, type InsertEvaluation
} from "@shared/schema";
import { eq, and, desc } from "drizzle-orm";

export interface IStorage {
  // Profiles
  getProfile(userId: string): Promise<Profile | undefined>;
  createProfile(profile: InsertProfile): Promise<Profile>;
  updateProfile(userId: string, updates: Partial<InsertProfile>): Promise<Profile>;

  // Courses
  getCourses(filters?: { category?: string; level?: string }): Promise<Course[]>;
  getCourse(id: number): Promise<CourseWithModules | undefined>;
  createCourse(course: InsertCourse): Promise<Course>;
  updateCourse(id: number, updates: Partial<InsertCourse>): Promise<Course>;

  // Modules & Lessons
  createModule(module: InsertModule): Promise<Module>;
  createLesson(lesson: InsertLesson): Promise<Lesson>;
  getLesson(id: number): Promise<Lesson | undefined>;

  // Enrollments
  enrollUser(enrollment: InsertEnrollment): Promise<Enrollment>;
  getUserEnrollments(userId: string): Promise<(Course & { progress: number })[]>;
  getEnrollment(userId: string, courseId: number): Promise<Enrollment | undefined>;

  // Submissions & Evaluations
  createSubmission(submission: InsertSubmission): Promise<Submission>;
  getSubmission(lessonId: number, userId: string): Promise<(Submission & { evaluation?: Evaluation }) | undefined>;
  createEvaluation(evaluation: InsertEvaluation): Promise<Evaluation>;
}

export class DatabaseStorage implements IStorage {
  // Profiles
  async getProfile(userId: string): Promise<Profile | undefined> {
    const [profile] = await db.select().from(profiles).where(eq(profiles.userId, userId));
    return profile;
  }

  async createProfile(profile: InsertProfile): Promise<Profile> {
    const [newProfile] = await db.insert(profiles).values(profile).returning();
    return newProfile;
  }

  async updateProfile(userId: string, updates: Partial<InsertProfile>): Promise<Profile> {
    const [updated] = await db.update(profiles)
      .set(updates)
      .where(eq(profiles.userId, userId))
      .returning();
    return updated;
  }

  // Courses
  async getCourses(filters?: { category?: string; level?: string }): Promise<Course[]> {
    let query = db.select().from(courses);
    
    if (filters?.category) {
      query.where(eq(courses.category, filters.category));
    }
    // Add more filters as needed

    return await query;
  }

  async getCourse(id: number): Promise<CourseWithModules | undefined> {
    const [course] = await db.select().from(courses).where(eq(courses.id, id));
    if (!course) return undefined;

    const courseModules = await db.select().from(modules)
      .where(eq(modules.courseId, id))
      .orderBy(modules.order);

    const modulesWithLessons = await Promise.all(courseModules.map(async (m) => {
      const moduleLessons = await db.select().from(lessons)
        .where(eq(lessons.moduleId, m.id))
        .orderBy(lessons.order);
      return { ...m, lessons: moduleLessons };
    }));

    return { ...course, modules: modulesWithLessons };
  }

  async createCourse(course: InsertCourse): Promise<Course> {
    const [newCourse] = await db.insert(courses).values(course).returning();
    return newCourse;
  }

  async updateCourse(id: number, updates: Partial<InsertCourse>): Promise<Course> {
    const [updated] = await db.update(courses).set(updates).where(eq(courses.id, id)).returning();
    return updated;
  }

  // Modules & Lessons
  async createModule(module: InsertModule): Promise<Module> {
    const [newModule] = await db.insert(modules).values(module).returning();
    return newModule;
  }

  async createLesson(lesson: InsertLesson): Promise<Lesson> {
    const [newLesson] = await db.insert(lessons).values(lesson).returning();
    return newLesson;
  }

  async getLesson(id: number): Promise<Lesson | undefined> {
    const [lesson] = await db.select().from(lessons).where(eq(lessons.id, id));
    return lesson;
  }

  // Enrollments
  async enrollUser(enrollment: InsertEnrollment): Promise<Enrollment> {
    const [newEnrollment] = await db.insert(enrollments).values(enrollment).returning();
    return newEnrollment;
  }

  async getUserEnrollments(userId: string): Promise<(Course & { progress: number })[]> {
    const userEnrollments = await db.select({
      course: courses,
      enrollment: enrollments
    })
    .from(enrollments)
    .innerJoin(courses, eq(enrollments.courseId, courses.id))
    .where(eq(enrollments.userId, userId));

    return userEnrollments.map(({ course, enrollment }) => ({
      ...course,
      progress: enrollment.progress || 0
    }));
  }

  async getEnrollment(userId: string, courseId: number): Promise<Enrollment | undefined> {
    const [enrollment] = await db.select().from(enrollments)
      .where(and(
        eq(enrollments.userId, userId),
        eq(enrollments.courseId, courseId)
      ));
    return enrollment;
  }

  // Submissions & Evaluations
  async createSubmission(submission: InsertSubmission): Promise<Submission> {
    const [newSubmission] = await db.insert(submissions).values(submission).returning();
    return newSubmission;
  }

  async getSubmission(lessonId: number, userId: string): Promise<(Submission & { evaluation?: Evaluation }) | undefined> {
    const [submission] = await db.select().from(submissions)
      .where(and(
        eq(submissions.lessonId, lessonId),
        eq(submissions.userId, userId)
      ))
      .orderBy(desc(submissions.submittedAt));
    
    if (!submission) return undefined;

    const [evaluation] = await db.select().from(evaluations)
      .where(eq(evaluations.submissionId, submission.id));

    return { ...submission, evaluation };
  }

  async createEvaluation(evaluation: InsertEvaluation): Promise<Evaluation> {
    const [newEvaluation] = await db.insert(evaluations).values(evaluation).returning();
    return newEvaluation;
  }
}

export const storage = new DatabaseStorage();
