import { NextRequest, NextResponse } from "next/server";
import cloudinary from "@/lib/services/file-upload";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ publicId: string }> },
) {
  try {
    const { publicId } = await params;

    const result = await cloudinary.api.resource(publicId, {
      resource_type: "image",
    });

    return NextResponse.json({
      success: true,
      data: {
        id: result.asset_id,
        publicId: result.public_id,
        url: result.secure_url,
        resourceType: result.resource_type,
        format: result.format,
        width: result.width,
        height: result.height,
        bytes: result.bytes,
      },
    });
  } catch (error) {
    console.error("Error fetching image:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch image" },
      { status: 500 },
    );
  }
}
