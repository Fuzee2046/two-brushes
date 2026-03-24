// 故事详情 API — 获取、更新、删除
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// 获取故事详情（含章节和插图）
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const story = await prisma.story.findUnique({
    where: { id },
    include: {
      chapters: {
        orderBy: { orderIndex: "asc" },
        include: { images: true },
      },
      bookConfig: true,
    },
  });

  if (!story) {
    return NextResponse.json({ error: "故事不存在" }, { status: 404 });
  }

  return NextResponse.json(story);
}

// 更新故事
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const data = await request.json();

  const story = await prisma.story.update({
    where: { id },
    data: {
      title: data.title,
      polishedContent: data.polishedContent,
    },
  });

  return NextResponse.json(story);
}
