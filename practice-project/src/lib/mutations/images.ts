import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryKeys } from "@/lib/api";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { UploadedImage } from "@/lib/queries/images";

const uploadImage = async (file: File): Promise<UploadedImage> => {
  const formData = new FormData();
  formData.append("file", file);

  return apiRequest("/uploads", {
    method: "POST",
    body: formData,
  });
};

export const useUploadImage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: uploadImage,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.images.all });
      toast.success("Image uploaded successfully");
    },
    onError: (error) => {
      const message =
        error instanceof Error ? error.message : "Failed to upload image";
      toast.error(message);
    },
  });
};
