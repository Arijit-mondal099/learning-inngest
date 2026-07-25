import { inngest } from "@/inngest/client";
import { requireAuth } from "@/lib/auth/middleware";
import { prisma } from "@/lib/db/prisma";
import { answerSchema } from "@/lib/validations/answer";
import { NextRequest, NextResponse } from "next/server";

// GET /api/answers?questionId=xxx&authorId=xxx&page=1&limit=10 - Get answers
export async function GET(req: NextRequest) {
  try {
    const questionId = req.nextUrl.searchParams.get("questionId");
    const authorId = req.nextUrl.searchParams.get("authorId");
    const page = parseInt(req.nextUrl.searchParams.get("page") || "1");
    const limit = parseInt(req.nextUrl.searchParams.get("limit") || "10");
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = { isDeleted: false };
    if (questionId) where.questionId = questionId;
    if (authorId) where.authorId = authorId;

    const answers = await prisma.answer.findMany({
      where: where as Record<string, unknown>,
      skip,
      take: limit,
      orderBy: [
        { isAccepted: "desc" },
        { votes: "desc" },
        { createdAt: "desc" },
      ],
      include: {
        author: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
      },
    });

    const total = await prisma.answer.count({ where: where as Record<string, unknown> });

    return NextResponse.json({
      success: true,
      data: answers,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error("Error fetching answers:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch answers" },
      { status: 500 },
    );
  }
}

// POST /api/answers - Create a new answer
export async function POST(req: NextRequest) {
  try {
    const response = await requireAuth(req);
    if (response.error) return response.error;

    const { userId: authorId } = response;

    const body = await req.json();
    const validationResponse = answerSchema.safeParse(body);

    if (!validationResponse.success) {
      return NextResponse.json(
        {
          success: false,
          error: validationResponse.error.issues.map((i) => i.message),
        },
        { status: 400 },
      );
    }

    const { content, questionId } = validationResponse.data;

    const newAnswer = await prisma.answer.create({
      data: {
        questionId,
        authorId,
        content,
        isAiGenerated: false,
      },
    });

    const q = await prisma.question.findFirst({
      where: { id: questionId },
    });

    // Notification (fire-and-forget)
    if (q) {
      inngest.send({
        name: "answer.created",
        data: {
          questionId,
          userId: q.authorId,
          answerType: "human",
        },
      }).catch(() => {});
    }

    return NextResponse.json({
      success: true,
      data: newAnswer,
    });
  } catch (error) {
    console.error("Error creating answer:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create answer" },
      { status: 500 },
    );
  }
}
