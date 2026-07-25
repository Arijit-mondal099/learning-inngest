import { useQueryClient, useMutation } from "@tanstack/react-query";
import { apiRequest, queryKeys } from "@/lib/api";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

interface Data {
  questionId: string;
  content: string;
}

export const useCreateAnswer = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: Data) =>
      apiRequest("/answers", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.questions.detail(variables.questionId) });
      toast.success("Answer posted successfully!");
    },
    onError: (error) => {
      const message =
        error instanceof Error ? error.message : "Failed to post answer";
      toast.error(message);
    },
  });
};

interface AcceptResponse {
  success: boolean;
  message: string;
  accepted: boolean;
}

export const useAcceptAnswer = (questionId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (answerId: string) =>
      apiRequest<AcceptResponse>(`/answers/${answerId}/accept`, {
        method: "PATCH",
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.questions.detail(questionId) });
      toast.success("Answer status updated");
    },
    onError: (error) => {
      const msg = error instanceof Error ? error.message : "Failed to update answer";
      toast.error(msg);
    },
  });
};

interface EditAnswerData {
  content: string;
}

export const useEditAnswer = (answerId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: EditAnswerData) =>
      apiRequest(`/answers/${answerId}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.answers.detail(answerId) });
      toast.success("Answer updated");
    },
    onError: (error) => {
      const msg = error instanceof Error ? error.message : "Failed to update answer";
      toast.error(msg);
    },
  });
};
