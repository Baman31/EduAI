import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";
import type { InsertSubmission } from "@shared/schema";

export function useSubmission(lessonId: number) {
  return useQuery({
    queryKey: [api.submissions.get.path, lessonId],
    queryFn: async () => {
      const url = buildUrl(api.submissions.get.path, { lessonId });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch submission");
      return api.submissions.get.responses[200].parse(await res.json());
    },
    enabled: !!lessonId,
  });
}

export function useSubmitLesson() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ lessonId, data }: { lessonId: number, data: Omit<InsertSubmission, 'userId' | 'lessonId'> }) => {
      const url = buildUrl(api.submissions.create.path, { lessonId });
      const res = await fetch(url, {
        method: api.submissions.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to submit lesson");
      return api.submissions.create.responses[201].parse(await res.json());
    },
    onSuccess: (data, { lessonId }) => {
      queryClient.invalidateQueries({ queryKey: [api.submissions.get.path, lessonId] });
      toast({ title: "Submitted!", description: "AI Evaluation complete." });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });
}
