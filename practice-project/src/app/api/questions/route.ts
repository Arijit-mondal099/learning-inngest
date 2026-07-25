import { inngest } from "@/inngest/client";
import { requireAuth } from "@/lib/auth/middleware";
import { prisma } from "@/lib/db/prisma";
import { questionSchema } from "@/lib/validations/question";
import { NextRequest, NextResponse } from "next/server";

/**
 * GET /api/questions?page=1&limit=10&filter=all&sort=newest - List all questions
 * Auth not required
 */
export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1") ?? 1;
    const take = parseInt(searchParams.get("limit") || "10") ?? 10;
    const skip = (page - 1) * take;
    const filter = searchParams.get("filter") || "all";
    const sort = searchParams.get("sort") || "newest";
    const authorId = searchParams.get("authorId");

    const where: Record<string, unknown> = { isDeleted: false };

    if (authorId) {
      where.authorId = authorId;
    }

    if (filter === "ai-answered") {
      where.aiAnswerGenerated = true;
    } else if (filter === "unanswered") {
      where.answers = { none: {} };
    }

    let orderBy: Record<string, unknown> = { createdAt: "desc" };
    if (sort === "votes") {
      orderBy = { votes: "desc" };
    } else if (sort === "popular") {
      orderBy = { views: "desc" };
    }

    const questionsData = await prisma.question.findMany({
      include: {
        author: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
        questionTags: {
          select: {
            tag: true,
          },
        },
        _count: {
          select: { answers: true },
        },
      },
      where: where as Record<string, unknown>,
      skip,
      take,
      orderBy: orderBy as Record<string, unknown>,
    });

    const total = await prisma.question.count({ where: where as Record<string, unknown> });
    const totalPages = Math.ceil(total / take);

    // Transform the data to match the expected format
    const questions = questionsData.map((q) => ({
      id: q.id,
      title: q.title,
      body: q.body,
      tags: q.questionTags.map((qt) => qt.tag.name),
      views: q.views,
      votes: q.votes,
      aiAnswerGenerated: q.aiAnswerGenerated,
      answerCount: q._count.answers,
      createdAt: q.createdAt,
      author: q.author,
    }));

    return NextResponse.json({
      success: true,
      data: {
        questions: questions,
        pagination: {
          page,
          limit: take,
          total,
          totalPages,
        },
      },
    });
  } catch (error) {
    console.error("Error fetching questions:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch questions" },
      { status: 500 },
    );
  }
}

/**
 * POST /api/questions - create a question
 * Auth required
 */
export async function POST(req: NextRequest) {
  try {
    const response = await requireAuth(req);
    if (response.error) return response.error;

    const { userId } = response;

    const body = await req.json();
    const validateBody = questionSchema.safeParse(body);

    if (!validateBody.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid input",
          details: validateBody.error.format(),
        },
        { status: 400 },
      );
    }

    const { body: questionBody, images, title, tags } = validateBody.data;

    const questionData: Record<string, unknown> = {
      body: questionBody,
      title,
      images: images || [],
      authorId: userId,
    };

    if (tags && tags.length > 0) {
      questionData.questionTags = {
        create: await Promise.all(
          tags.map(async (name) => {
            const tag = await prisma.tag.upsert({
              where: { slug: name.replace(/\s+/g, "-").toLowerCase() },
              update: { usageCount: { increment: 1 } },
              create: {
                name,
                slug: name.replace(/\s+/g, "-").toLowerCase(),
                description: "",
              },
            });
            return { tagId: tag.id };
          }),
        ),
      };
    }

    const newQuestion = await prisma.question.create({
      data: questionData as any,
    });

    // AI ans generation in background (fire-and-forget)
    inngest.send({
      name: "question.created",
      data: {
        questionId: newQuestion.id,
        title: newQuestion.title,
        body: newQuestion.body,
        images: newQuestion.images,
        authorId: newQuestion.authorId,
      },
    }).catch(() => {});

    return NextResponse.json({
      success: true,
      data: newQuestion,
    });
  } catch (error) {
    console.error("Error createing question:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create question" },
      { status: 500 },
    );
  }
}
