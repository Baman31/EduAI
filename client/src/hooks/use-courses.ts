import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";
import type { InsertCourse, InsertModule, InsertLesson, InsertEnrollment, Course } from "@shared/schema";

export function useCourses(filters?: { search?: string; category?: string; level?: string }) {
  const queryKey = [api.courses.list.path, filters];
  
  return useQuery({
    queryKey,
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.search) params.append("search", filters.search);
      if (filters?.category) params.append("category", filters.category);
      if (filters?.level) params.append("level", filters.level);
      
      const url = `${api.courses.list.path}?${params.toString()}`;
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch courses");
      return api.courses.list.responses[200].parse(await res.json());
    },
  });
}

export function useCourse(id: number) {
  return useQuery({
    queryKey: [api.courses.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.courses.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch course");
      return api.courses.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

export function useCreateCourse() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertCourse) => {
      const res = await fetch(api.courses.create.path, {
        method: api.courses.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create course");
      return api.courses.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.courses.list.path] });
      toast({ title: "Success", description: "Course created successfully!" });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });
}

export function useEnrollCourse() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (courseId: number) => {
      const url = buildUrl(api.enrollments.enroll.path, { courseId });
      const res = await fetch(url, {
        method: api.enrollments.enroll.method,
        credentials: "include",
      });
      if (!res.ok) {
        if (res.status === 400) throw new Error("Already enrolled");
        throw new Error("Failed to enroll");
      }
      return api.enrollments.enroll.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.enrollments.my.path] });
      toast({ title: "Success", description: "Enrolled in course!" });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });
}

export function useMyEnrollments() {
  return useQuery({
    queryKey: [api.enrollments.my.path],
    queryFn: async () => {
      const res = await fetch(api.enrollments.my.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch enrollments");
      return api.enrollments.my.responses[200].parse(await res.json());
    },
  });
}

// Hooks for modules and lessons would go here similarly
export function useCreateModule() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ courseId, data }: { courseId: number, data: Omit<InsertModule, 'courseId'> }) => {
      const url = buildUrl(api.modules.create.path, { courseId });
      const res = await fetch(url, {
        method: api.modules.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create module");
      return api.modules.create.responses[201].parse(await res.json());
    },
    onSuccess: (_, { courseId }) => {
      queryClient.invalidateQueries({ queryKey: [api.courses.get.path, courseId] });
      toast({ title: "Success", description: "Module added!" });
    },
  });
}

export function useCreateLesson() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ moduleId, courseId, data }: { moduleId: number, courseId: number, data: Omit<InsertLesson, 'moduleId'> }) => {
      const url = buildUrl(api.lessons.create.path, { moduleId });
      const res = await fetch(url, {
        method: api.lessons.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create lesson");
      return api.lessons.create.responses[201].parse(await res.json());
    },
    onSuccess: (_, { courseId }) => {
      queryClient.invalidateQueries({ queryKey: [api.courses.get.path, courseId] });
      toast({ title: "Success", description: "Lesson added!" });
    },
  });
}
