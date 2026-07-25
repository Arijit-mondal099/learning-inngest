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

    const { slug: answerId } = await params;
    const { userId } = response;
    const { vote } = (await req.json()) as { vote: "up" | "down" };

    const answer = await prisma.answer.findFirst({
      where: { id: answerId, isDeleted: false },
    });

    if (!answer) {
      return NextResponse.json(
        { success: false, error: "Answer not found" },
        { status: 404 },
      );
    }

    const increment = vote === "up" ? 1 : -1;

    await prisma.answer.update({
      where: { id: answerId },
      data: { votes: { increment } },
    });

    return NextResponse.json({ success: true, votes: answer.votes + increment });
  } catch (error) {
    console.error("Error voting on answer:", error);
    return NextResponse.json(
      { success: false, error: "Failed to vote" },
      { status: 500 },
    );
  }
}
