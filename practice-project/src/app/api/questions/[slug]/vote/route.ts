import { requireAuth } from "@/lib/auth/middleware";
import { prisma } from "@/lib/db/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  try {
    const response = await requireAuth(req);
    if (response.error) return NextResponse.error();

    const { slug: questionId } = await params;
    const { vote } = (await req.json()) as { vote: "up" | "down" };

    const question = await prisma.question.findFirst({
      where: { id: questionId, isDeleted: false },
    });

    if (!question) {
      return NextResponse.json(
        { success: false, error: "Question not found" },
        { status: 404 },
      );
    }

    const increment = vote === "up" ? 1 : -1;

    await prisma.question.update({
      where: { id: questionId },
      data: { votes: { increment } },
    });

    return NextResponse.json({ success: true, votes: question.votes + increment });
  } catch (error) {
    console.error("Error voting on question:", error);
    return NextResponse.json(
      { success: false, error: "Failed to vote" },
      { status: 500 },
    );
  }
}
