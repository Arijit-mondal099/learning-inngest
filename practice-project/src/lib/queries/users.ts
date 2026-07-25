import { apiRequest, queryKeys } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";

interface UserProfileResponse {
  success: boolean;
  data: {
    user: {
      id: string;
      name: string;
      email: string;
      image: string | null;
      createdAt: string;
    };
    profile: { questionCount: number; answerCount: number };
    questions: Array<{
      id: string;
      title: string;
      body: string;
      tags?: string[];
      views: number;
      votes: number;
      aiAnswerGenerated: boolean;
      answerCount: number;
      createdAt: string;
      author: { id: string; name: string; image: string | null };
    }>;
    answers: Array<{
      id: string;
      content: string;
      votes: number;
      isAiGenerated: boolean;
      isAccepted: boolean;
      createdAt: string;
      question: { id: string; title: string };
    }>;
  };
}

interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export const useUserProfile = (id: string) => {
  return useQuery({
    queryKey: queryKeys.users.profile(id),
    queryFn: () => apiRequest<UserProfileResponse>(`/users/${id}`),
    enabled: !!id,
  });
};

export const useUserQuestions = (userId: string, page: number = 1) => {
  return useQuery({
    queryKey: queryKeys.users.questions(userId, page),
    queryFn: () =>
      apiRequest<PaginatedResponse<any>>(
        `/questions?authorId=${userId}&page=${page}&limit=10`,
      ),
    enabled: !!userId,
  });
};

export const useUserAnswers = (userId: string, page: number = 1) => {
  return useQuery({
    queryKey: queryKeys.users.answers(userId, page),
    queryFn: () =>
      apiRequest<PaginatedResponse<any>>(
        `/answers?authorId=${userId}&page=${page}&limit=10`,
      ),
    enabled: !!userId,
  });
};
