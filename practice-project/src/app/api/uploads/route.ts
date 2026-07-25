import { NextRequest, NextResponse } from "next/server";
import cloudinary from "@/lib/services/file-upload";
import { requireAuth } from "@/lib/auth/middleware";
import type { UploadApiResponse } from "cloudinary";

export async function POST(req: NextRequest) {
  try {
    const response = await requireAuth(req);
    if (response.error) return response.error;

    const formData = await req.formData();

    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { message: "No file uploaded" },
        { status: 400 },
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const result = await new Promise<UploadApiResponse>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "uploads-ask",
          resource_type: "auto",
        },
        (error, result) => {
          if (error) {
            reject(error);
            return;
          }

          if (!result) {
            reject(new Error("Cloudinary did not return an upload result."));
            return;
          }

          resolve(result);
        },
      );

      stream.end(buffer);
    });

    return NextResponse.json(
      {
        id: result.asset_id,
        publicId: result.public_id,
        url: result.secure_url,
        resourceType: result.resource_type,
        format: result.format,
        width: result.width,
        height: result.height,
        bytes: result.bytes,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: "Upload failed" }, { status: 500 });
  }
}
