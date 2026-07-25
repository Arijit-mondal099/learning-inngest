import { apiRequest, queryKeys } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";

interface SearchResult {
  id: string;
  title: string;
  body: string;
  tags: string[];
  images: string[];
  views: number;
  votes: number;
  createdAt: string;
  author: { id: string; name: string; image: string | null };
}

interface SearchResponse {
  success: boolean;
  results: SearchResult[];
}

export const useSearch = (q: string) => {
  return useQuery({
    queryKey: queryKeys.search.query(q),
    queryFn: () =>
      apiRequest<SearchResponse>(`/search?q=${encodeURIComponent(q)}`),
    enabled: q.length >= 2,
    staleTime: 0,
  });
};
