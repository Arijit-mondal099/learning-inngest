import { requireAuth } from "@/lib/auth/middleware";
import { prisma } from "@/lib/db/prisma";
import { NextRequest, NextResponse } from "next/server";

// GET /api/answers/[slug] - Get a single answer by ID
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug: answerId } = await params;

    const answer = await prisma.answer.findFirst({
      where: { id: answerId, isDeleted: false },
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

    if (!answer) {
      return NextResponse.json(
        { success: false, error: "Answer not found" },
        { status: 404 },
      );
    }

    return NextResponse.json({ success: true, data: answer });
  } catch (error) {
    console.error("Error fetching answer:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch answer" },
      { status: 500 },
    );
  }
}

// PATCH /api/answers/[slug] - Edit an answer
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  try {
    const response = await requireAuth(req);
    if (response.error) return response.error;

    const { slug: answerId } = await params;
    const { userId } = response;

    const answer = await prisma.answer.findFirst({
      where: { id: answerId, isDeleted: false },
    });

    if (!answer) {
      return NextResponse.json(
        { success: false, error: "Answer not found" },
        { status: 404 },
      );
    }

    if (answer.authorId !== userId) {
      return NextResponse.json(
        { success: false, error: "Only the answer author can edit this answer" },
        { status: 403 },
      );
    }

    if (answer.isAiGenerated) {
      return NextResponse.json(
        { success: false, error: "AI-generated answers cannot be edited" },
        { status: 400 },
      );
    }

    const { content, images } = await req.json();

    if (!content || typeof content !== "string") {
      return NextResponse.json(
        { success: false, error: "Content is required" },
        { status: 400 },
      );
    }

    const updateData: Record<string, unknown> = { content };
    if (images !== undefined) updateData.images = images;

    const updated = await prisma.answer.update({
      where: { id: answerId },
      data: updateData,
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error("Error updating answer:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update answer" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  try {
    const response = await requireAuth(req);
    if (response.error) return NextResponse.error();

    const { slug: answerId } = await params;
    const { userId } = response;

    const answer = await prisma.answer.findFirst({
      where: {
        id: answerId,
        isDeleted: false,
      },
    });

    if (!answer) {
      return NextResponse.json(
        { success: false, error: "Answer not found" },
        { status: 404 },
      );
    }

    if (answer.authorId !== userId) {
      return NextResponse.json(
        {
          success: false,
          error: "Only the answer author can delete this answer",
        },
        { status: 403 },
      );
    }

    if (answer.isAiGenerated) {
      return NextResponse.json(
        { success: false, error: "AI-generated answers cannot be deleted" },
        { status: 400 },
      );
    }

    await prisma.answer.update({
      where: { id: answerId },
      data: { isDeleted: true },
    });

    if (answer.isAccepted) {
      await prisma.question.update({
        where: { id: answer.questionId },
        data: { acceptedAnswerId: null },
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting answer:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete answer" },
      { status: 500 },
    );
  }
}
