import { apiRequest, queryKeys, type AnswerWithAuthor } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";

interface AnswersResponse {
  success: boolean;
  data: AnswerWithAuthor[];
}

interface AnswerResponse {
  success: boolean;
  data: AnswerWithAuthor;
}

export const getAnswers = async (
  questionId: string,
): Promise<AnswersResponse> =>
  apiRequest(`/answers?questionId=${questionId}`);

export const getAnswer = async (id: string): Promise<AnswerResponse> =>
  apiRequest(`/answers/${id}`);

export const useAnswers = (questionId: string) => {
  return useQuery({
    queryKey: queryKeys.answers.list({ questionId }),
    queryFn: () => getAnswers(questionId),
    staleTime: 1000 * 60 * 5,
    enabled: !!questionId,
  });
};

export const useAnswer = (id: string) => {
  return useQuery({
    queryKey: queryKeys.answers.detail(id),
    queryFn: () => getAnswer(id),
    staleTime: 1000 * 60 * 5,
    enabled: !!id,
  });
};
