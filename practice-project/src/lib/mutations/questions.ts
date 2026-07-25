import { useQueryClient, useMutation } from "@tanstack/react-query";
import { apiRequest, queryKeys, type QuestionWithAuthor } from "../api";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

interface Data {
  title: string;
  body: string;
  tags: string[];
  images: string[];
}

// Mutation function
const createQuestion = async (
  data: Data,
): Promise<{ data: QuestionWithAuthor }> => {
  return apiRequest(`/questions`, {
    method: "POST",
    body: JSON.stringify(data),
  });
};

export const useCreateQuestion = () => {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: createQuestion,
    onSuccess: (response) => {
      // Invalidate questions list to refresh
      queryClient.invalidateQueries({ queryKey: queryKeys.questions.lists() });

      toast.success("Question created successfully!");

      // Navigate to the new question
      router.push(`/questions/${response.data.id}`);
    },
    onError: (error) => {
      console.error("Failed to create question:", error);
      const errorMessage =
        error instanceof Error ? error.message : "Failed to create question";
      toast.error(errorMessage);
    },
  });
};

interface EditQuestionData {
  title?: string;
  body?: string;
  tags?: string[];
}

export const useEditQuestion = (questionId: string) => {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: (data: EditQuestionData) =>
      apiRequest(`/questions/${questionId}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.questions.detail(questionId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.questions.lists() });
      toast.success("Question updated");
      router.refresh();
    },
    onError: (error) => {
      const msg = error instanceof Error ? error.message : "Failed to update question";
      toast.error(msg);
    },
  });
};
