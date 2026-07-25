import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const questionId = searchParams.get("questionId");

    const { prisma } = await import("@/lib/db/prisma");

    const where: Record<string, unknown> = {
      images: { isEmpty: false },
      isDeleted: false,
    };

    if (questionId) {
      where.id = questionId;
    }

    const questions = await prisma.question.findMany({
      where: where as Record<string, unknown>,
      select: {
        id: true,
        images: true,
      },
    });

    const images = questions.flatMap((q) =>
      q.images.map((url: string) => ({ url, questionId: q.id })),
    );

    return NextResponse.json({ success: true, data: images });
  } catch (error) {
    console.error("Error fetching images:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch images" },
      { status: 500 },
    );
  }
}
