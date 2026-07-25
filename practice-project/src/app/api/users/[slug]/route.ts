// GET /api/users/[id] - Get user profile with stats

import { prisma } from "@/lib/db/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug: userId } = await params;

    const user = await prisma.user.findFirst({
      where: { id: userId },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 },
      );
    }

    const resentQuestions = await prisma.question.findMany({
      where: { authorId: userId, isDeleted: false },
      orderBy: { createdAt: "desc" },
      take: 5,
    });
    const resentAnswers = await prisma.answer.findMany({
      where: { authorId: userId, isDeleted: false },
      include: {
        question: {
          select: { id: true, title: true },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 5,
    });

    const questionCount = await prisma.question.count({
      where: { authorId: userId },
    });
    const answerCount = await prisma.answer.count({
      where: { authorId: userId },
    });

    return NextResponse.json({
      success: true,
      data: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
          createdAt: user.createdAt,
        },
        profile: { questionCount, answerCount },
        questions: resentQuestions,
        answers: resentAnswers,
      },
    });
  } catch (error) {
    console.error("Error fetching user:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch user" },
      { status: 500 },
    );
  }
}
