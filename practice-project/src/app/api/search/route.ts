// GET /api/search - Simple search for questions

import { prisma } from "@/lib/db/prisma";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const searchQuerySchema = z
  .string()
  .min(2, "Query must be at least 2 characters");

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const query = searchParams.get("q");

    const validate = searchQuerySchema.safeParse(query);

    if (validate.error) {
      return NextResponse.json(
        { success: false, error: validate.error.message },
        { status: 400 },
      );
    }

    // Simple case-insensitive search in title and body
    const searchPattern = `%${query}%`;

    const resultsData = await prisma.question.findMany({
      where: {
        OR: [
          { title: { contains: searchPattern, mode: "insensitive" } },
          { body: { contains: searchPattern, mode: "insensitive" } },
        ],
      },
      take: 20,
      orderBy: [{ createdAt: "desc" }, { views: "desc" }],
      include: {
        author: {
          select: { id: true, name: true, email: true, image: true },
        },
        questionTags: {
          select: { tag: true },
        },
      },
    });

    // Transform the data to match the expected format
    const results = resultsData.map((q) => ({
      id: q.id,
      title: q.title,
      body: q.body,
      tags: q.questionTags.map((qt) => qt.tag.name),
      images: q.images,
      views: q.views,
      votes: q.votes,
      createdAt: q.createdAt,
      author: q.author,
    }));

    return NextResponse.json({ success: true, results }, { status: 200 });
  } catch (error) {
    console.error("Search error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to search questions" },
      { status: 500 },
    );
  }
}
