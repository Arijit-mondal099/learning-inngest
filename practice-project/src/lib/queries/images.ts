import { apiRequest, queryKeys } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";

export interface UploadedImage {
  id: string;
  publicId: string;
  url: string;
  resourceType: string;
  format: string;
  width: number;
  height: number;
  bytes: number;
}

interface QuestionImage {
  url: string;
  questionId: string;
}

interface ImagesResponse {
  success: boolean;
  data: QuestionImage[];
}

interface ImageResponse {
  success: boolean;
  data: UploadedImage;
}

export const getImages = async (
  questionId?: string,
): Promise<ImagesResponse> => {
  const query = questionId ? `?questionId=${questionId}` : "";
  return apiRequest(`/images${query}`);
};

export const getImage = async (
  publicId: string,
): Promise<ImageResponse> => {
  return apiRequest(`/images/${publicId}`);
};

export const useImages = (questionId?: string) => {
  return useQuery({
    queryKey: queryKeys.images.list({ questionId: questionId ?? "" }),
    queryFn: () => getImages(questionId),
    staleTime: 1000 * 60 * 5,
  });
};

export const useImage = (publicId: string) => {
  return useQuery({
    queryKey: queryKeys.images.detail(publicId),
    queryFn: () => getImage(publicId),
    staleTime: 1000 * 60 * 5,
    enabled: !!publicId,
  });
};
