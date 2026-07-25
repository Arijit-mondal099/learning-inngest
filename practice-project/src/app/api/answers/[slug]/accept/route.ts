import { inngest } from "@/inngest/client";
import { requireAuth } from "@/lib/auth/middleware";
import { prisma } from "@/lib/db/prisma";
import { NextRequest, NextResponse } from "next/server";

// POST /api/answers/[id]/accept - Accept/unaccept an answer
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  try {
    const response = await requireAuth(req);
    if (response.error) return NextResponse.error();

    const { slug: answerId } = await params;
    const { userId } = response;

    const answer = await prisma.answer.findFirst({
      where: { id: answerId },
      include: {
        question: {
          select: { id: true, authorId: true, acceptedAnswerId: true },
        },
      },
    });

    if (!answer) {
      return NextResponse.json(
        { success: false, error: "Answer not found" },
        { status: 404 },
      );
    }

    // Only question author can accept answers
    if (answer.question.authorId !== userId) {
      return NextResponse.json(
        {
          success: false,
          error: "Only the question author can accept answers",
        },
        { status: 403 },
      );
    }

    // Cannot accept own answer
    if (answer.authorId === userId) {
      return NextResponse.json(
        { success: false, error: "You cannot accept your own answer" },
        { status: 400 },
      );
    }

    // Cannot accept AI-generated answers
    if (answer.isAiGenerated) {
      return NextResponse.json(
        { success: false, error: "AI-generated answers cannot be accepted" },
        { status: 400 },
      );
    }

    // Check if this answer is already accepted
    const isCurrentlyAccepted = answer.isAccepted;

    if (isCurrentlyAccepted) {
      // Unaccept the answer (toggle off)

      await prisma.answer.update({
        where: { id: answerId },
        data: { isAccepted: false },
      });

      await prisma.question.update({
        where: { id: answer.questionId },
        data: { acceptedAnswerId: null },
      });

      return NextResponse.json({
        success: true,
        message: "Answer unaccepted",
        accepted: false,
      });
    } else {
      // Check if another answer is already accepted
      const previouslyAcceptedAnswer = await prisma.answer.findFirst({
        where: {
          id: answerId,
          questionId: answer.questionId,
          isAccepted: true,
        },
      });

      // Handle different scenarios for batch operations
      if (
        previouslyAcceptedAnswer &&
        previouslyAcceptedAnswer.authorId &&
        answer.authorId
      ) {
        // Both previous and new answer have authors
        await prisma.answer.update({
          where: { id: answerId },
          data: { isAccepted: true },
        });

        await prisma.question.update({
          where: { id: answer.questionId },
          data: { acceptedAnswerId: answerId },
        });

        await prisma.answer.update({
          where: { id: previouslyAcceptedAnswer.id },
          data: { isAccepted: false },
        });
      } else if (
        previouslyAcceptedAnswer &&
        previouslyAcceptedAnswer.authorId
      ) {
        // Only previous answer has author
        await prisma.answer.update({
          where: { id: answerId },
          data: { isAccepted: true },
        });

        await prisma.question.update({
          where: { id: answer.questionId },
          data: { acceptedAnswerId: answerId },
        });

        await prisma.answer.update({
          where: { id: previouslyAcceptedAnswer.id },
          data: { isAccepted: false },
        });
      } else if (answer.authorId) {
        // Only new answer has author
        await prisma.answer.update({
          where: { id: answerId },
          data: { isAccepted: true },
        });

        await prisma.question.update({
          where: { id: answer.questionId },
          data: { acceptedAnswerId: answerId },
        });
      } else {
        // Neither has author (shouldn't happen but handle it)
        await prisma.answer.update({
          where: { id: answerId },
          data: { isAccepted: true },
        });

        await prisma.question.update({
          where: { id: answer.questionId },
          data: { acceptedAnswerId: answerId },
        });
      }

      // Send notification to answer author
      if (answer.authorId) {
        await inngest.send({
          name: "answer.accepted",
          data: {
            answerId,
            questionId: answer.questionId,
            authorId: answer.authorId,
          },
        });
      }

      return NextResponse.json({
        success: true,
        message: "Answer accepted",
        accepted: true,
      });
    }
  } catch (error) {
    console.error("Error accepting answer:", error);
    return NextResponse.json(
      { success: false, error: "Failed to accept answer" },
      { status: 500 },
    );
  }
}
