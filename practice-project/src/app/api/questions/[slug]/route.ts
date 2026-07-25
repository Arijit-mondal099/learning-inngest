import { requireAuth } from "@/lib/auth/middleware";
import { prisma } from "@/lib/db/prisma";
import { NextRequest, NextResponse } from "next/server";

// GET /api/questions/[slug] - Get question by ID with answers
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await params;

    const question = await prisma.question.findFirst({
      where: {
        id: slug,
        isDeleted: false,
      },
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
        answers: {
          where: {
            isDeleted: false,
          },
          orderBy: [
            { createdAt: "desc" },
            { votes: "desc" },
            { isAccepted: "desc" },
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
        },
      },
    });

    if (!question) {
      return NextResponse.json(
        { success: false, error: "Question not found" },
        { status: 404 },
      );
    }

    await prisma.question.update({
      where: {
        id: slug,
        isDeleted: false,
      },
      data: {
        views: question.views + 1,
      },
    });

    const tagIds = question.questionTags.map((qt) => qt.tag.id);

    let similarQuestions: Array<{ id: string; title: string; tag: string; votes: number; isAiAnswered: boolean }> = [];
    if (tagIds.length > 0) {
      const similar = await prisma.question.findMany({
        where: {
          id: { not: slug },
          isDeleted: false,
          questionTags: { some: { tagId: { in: tagIds } } },
        },
        include: {
          questionTags: { include: { tag: true }, take: 1 },
        },
        orderBy: [{ votes: "desc" }, { views: "desc" }],
        take: 5,
      });

      similarQuestions = similar.map((q) => ({
        id: q.id,
        title: q.title,
        tag: q.questionTags[0]?.tag?.name ?? "",
        votes: q.votes,
        isAiAnswered: q.aiAnswerGenerated,
      }));
    }

    return NextResponse.json(
      {
        success: true,
        data: { ...question, similarQuestions },
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.error("Error createing question:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fatch question" },
      { status: 500 },
    );
  }
}

// PATCH /api/questions/[slug] - Edit question
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  try {
    const response = await requireAuth(req);
    if (response.error) return response.error;

    const { slug } = await params;
    const { userId } = response;

    const question = await prisma.question.findFirst({
      where: { id: slug, isDeleted: false },
    });

    if (!question) {
      return NextResponse.json(
        { success: false, error: "Question not found" },
        { status: 404 },
      );
    }

    if (question.authorId !== userId) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 403 },
      );
    }

    const body = await req.json();
    const { title, body: questionBody, tags } = body;

    const updateData: Record<string, unknown> = {};
    if (title) updateData.title = title;
    if (questionBody) updateData.body = questionBody;

    if (tags && Array.isArray(tags) && tags.length > 0) {
      await prisma.questionTag.deleteMany({ where: { questionId: slug } });

      for (const name of tags) {
        const tag = await prisma.tag.upsert({
          where: { slug: name.replace(/\s+/g, "-").toLowerCase() },
          update: { usageCount: { increment: 1 } },
          create: {
            name,
            slug: name.replace(/\s+/g, "-").toLowerCase(),
            description: "",
          },
        });
        await prisma.questionTag.create({
          data: { questionId: slug, tagId: tag.id },
        });
      }
    }

    const updated = await prisma.question.update({
      where: { id: slug },
      data: updateData,
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error("Error updating question:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update question" },
      { status: 500 },
    );
  }
}

// DELETE /api/questions/[slug] - Delete question by ID
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  try {
    const response = await requireAuth(req);
    if (response.error) return response.error;

    const { slug } = await params;
    const { userId } = response;

    // verify ownership
    const question = await prisma.question.findFirst({
      where: {
        id: slug,
        authorId: userId,
      },
    });

    if (!question || question.authorId !== userId) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 403 },
      );
    }

    await prisma.question.update({
      where: { id: slug, authorId: userId },
      data: { isDeleted: true },
    });

    return NextResponse.json({
      success: true,
      message: "Question deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting question:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete question" },
      { status: 500 },
    );
  }
}
