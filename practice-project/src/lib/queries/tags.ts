import { apiRequest, queryKeys } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";

interface TagData {
  id: string;
  name: string;
  slug: string;
  description: string;
  usageCount: number;
}

interface TagsResponse {
  success: boolean;
  data: TagData[];
}

export const useTags = (query?: string) => {
  return useQuery({
    queryKey: queryKeys.tags.list(query),
    queryFn: () =>
      apiRequest<TagsResponse>(`/tags${query ? `?q=${encodeURIComponent(query)}` : ""}`),
  });
};
