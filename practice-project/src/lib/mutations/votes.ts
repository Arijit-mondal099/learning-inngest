import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest, queryKeys } from "@/lib/api";
import { toast } from "sonner";

interface VoteResponse {
  success: boolean;
  votes: number;
}

export const useVoteQuestion = (questionId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (vote: "up" | "down") =>
      apiRequest<VoteResponse>(`/questions/${questionId}/vote`, {
        method: "POST",
        body: JSON.stringify({ vote }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.questions.detail(questionId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.questions.lists() });
    },
    onError: (error) => {
      const msg = error instanceof Error ? error.message : "Failed to vote";
      toast.error(msg);
    },
  });
};

export const useVoteAnswer = (answerId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (vote: "up" | "down") =>
      apiRequest<VoteResponse>(`/answers/${answerId}/vote`, {
        method: "POST",
        body: JSON.stringify({ vote }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.answers.lists() });
    },
    onError: (error) => {
      const msg = error instanceof Error ? error.message : "Failed to vote";
      toast.error(msg);
    },
  });
};
