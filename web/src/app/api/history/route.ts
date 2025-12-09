import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { PaginationSchema } from "@/lib/validators";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const params = PaginationSchema.parse({
      page: searchParams.get("page") ?? undefined,
      pageSize: searchParams.get("pageSize") ?? undefined
    });

    const [items, total] = await prisma.$transaction([
      prisma.generatedPost.findMany({
        orderBy: { createdAt: "desc" },
        take: params.pageSize,
        skip: (params.page - 1) * params.pageSize
      }),
      prisma.generatedPost.count()
    ]);

    return NextResponse.json({
      data: items,
      meta: {
        total,
        page: params.page,
        pageSize: params.pageSize,
        totalPages: Math.ceil(total / params.pageSize)
      }
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Unable to fetch history" },
      { status: 400 }
    );
  }
}
