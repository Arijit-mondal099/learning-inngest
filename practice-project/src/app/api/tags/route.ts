import { prisma } from "@/lib/db/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  try {
    const query = req.nextUrl.searchParams.get("q");

    const where: Record<string, unknown> = {};
    if (query && query.length > 0) {
      where.name = { contains: query, mode: "insensitive" };
    }

    const tags = await prisma.tag.findMany({
      where,
      orderBy: { usageCount: "desc" },
      take: 50,
    });

    return NextResponse.json({ success: true, data: tags });
  } catch (error) {
    console.error("Error fetching tags:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch tags" },
      { status: 500 },
    );
  }
}
