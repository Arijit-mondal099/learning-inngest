import {
  apiRequest,
  queryKeys,
  type AnswerWithAuthor,
  type QuestionWithAuthor,
} from "@/lib/api";
import { useQuery } from "@tanstack/react-query";

// Extended question type with answer count from the API
export type QuestionWithAuthorAndCount = QuestionWithAuthor & {
  answerCount: number;
};

// API response types
export interface QuestionsResponse {
  data: {
    questions: QuestionWithAuthorAndCount[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  };
}

export interface QuestionResponse {
  data: QuestionWithAuthor & {
    answers?: AnswerWithAuthor[];
  };
}

// query functions
export const getQuestions = async (
  page: number = 1,
  limit: number = 10,
  filter: string = "all",
  sort: string = "newest",
): Promise<QuestionsResponse> =>
  await apiRequest(`/questions?page=${page}&limit=${limit}&filter=${filter}&sort=${sort}`);

export const getQuestion = async (id: string): Promise<QuestionResponse> =>
  await apiRequest(`/questions/${id}`);

// query hooks
export const useQuestions = (page: number = 1, filter: string = "all", sort: string = "newest") => {
  return useQuery({
    queryKey: queryKeys.questions.list({ page, limit: 10, filter, sort }),
    queryFn: () => getQuestions(page, 10, filter, sort),
    staleTime: 1000 * 60 * 5,
  });
};

export const useQuestion = (id: string) => {
  return useQuery({
    queryKey: queryKeys.questions.detail(id),
    queryFn: () => getQuestion(id),
    staleTime: 1000 * 60 * 5,
  });
};
