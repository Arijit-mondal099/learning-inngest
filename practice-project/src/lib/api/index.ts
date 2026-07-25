// API base configuration
const API_BASE = process.env.NEXT_PUBLIC_API_URL || "";

// Generic API wrapper
export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const url = `${API_BASE}${endpoint}`;

  const isFormData = options.body instanceof FormData;

  const response = await fetch(url, {
    headers: isFormData
      ? options.headers
      : {
          "Content-Type": "application/json",
          ...options.headers,
        },
    ...options,
  });

  // Always try to parse the JSON response for both success and error cases
  let data;
  try {
    data = await response.json();
  } catch (error) {
    // If JSON parsing fails and response is not ok, throw a generic error
    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }
    throw new Error("Failed to parse response" + error);
  }

  // Check if response is ok after parsing
  if (!response.ok) {
    // Extract user-friendly error message from response body
    const errorMessage =
      data?.error ||
      data?.message ||
      `API Error: ${response.status} ${response.statusText}`;
    throw new Error(errorMessage);
  }

  return data;
}

// Hierarchical query key factory following TanStack Query best practices
export const queryKeys = {
  // Question-related keys
  questions: {
    all: ["questions"] as const,
    lists: () => [...queryKeys.questions.all, "list"] as const,
    list: (filters: { page?: number, limit?: number, filter?: string, sort?: string }) => [...queryKeys.questions.lists(), filters] as const,
    details: () => [...queryKeys.questions.all, "details"] as const,
    detail: (id: string) => [...queryKeys.questions.details(), id] as const,
    search: (q: string) => [...queryKeys.questions.all, "search", q] as const
  },

  // User-related keys
  users: {
    all: ["users"] as const,
    profile: (id: string) => [...queryKeys.users.all, "profile", id] as const,
    questions: (userId: string, page: number) => [...queryKeys.users.all, "questions", userId, page] as const,
    answers: (userId: string, page: number) => [...queryKeys.users.all, "answers", userId, page] as const,
  },

  // Answer-related keys
  answers: {
    all: ["answers"] as const,
    lists: () => [...queryKeys.answers.all, "list"] as const,
    list: (filters: { questionId?: string }) => [...queryKeys.answers.lists(), filters] as const,
    details: () => [...queryKeys.answers.all, "detail"] as const,
    detail: (id: string) => [...queryKeys.answers.details(), id] as const,
  },

  // Tag-related keys
  tags: {
    all: ["tags"] as const,
    list: (query?: string) => [...queryKeys.tags.all, query ?? ""] as const,
  },

  // Search-related keys
  search: {
    all: ["search"] as const,
    query: (q: string) => [...queryKeys.search.all, q] as const,
  },

  // Image-related keys
  images: {
    all: ["images"] as const,
    lists: () => [...queryKeys.images.all, "list"] as const,
    list: (filters: { questionId?: string }) => [...queryKeys.images.lists(), filters] as const,
    details: () => [...queryKeys.images.all, "detail"] as const,
    detail: (publicId: string) => [...queryKeys.images.details(), publicId] as const,
  },
} as const;

export interface QuestionWithAuthor {
  id: string;
  title: string;
  body: string;
  authorId: string;
  author: { id: string; name: string; image: string | null };
  tags: string[];
  images: string[];
  views: number;
  votes: number;
  aiAnswerGenerated: boolean;
  acceptedAnswerId: string | null;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AnswerWithAuthor {
  id: string;
  questionId: string;
  content: string;
  images: string[];
  authorId: string;
  author: { id: string; name: string; image: string | null } | null;
  isAiGenerated: boolean;
  votes: number;
  isAccepted: boolean;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AnswerWithQuestion {
  id: string;
  content: string;
  images: string[];
  authorId: string;
  isAiGenerated: boolean;
  votes: number;
  isAccepted: boolean;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  question?: {
    id: string;
    title: string;
  } | null;
}
