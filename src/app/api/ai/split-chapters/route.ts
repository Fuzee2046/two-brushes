// AI 章节拆分 API
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createTextProvider } from "@/services/ai/text-provider";

export async function POST(request: Request) {
  const { storyId, chapterCount } = await request.json();

  const story = await prisma.story.findUnique({ where: { id: storyId } });
  if (!story || !story.polishedContent) {
    return NextResponse.json({ error: "请先完成故事润色" }, { status: 400 });
  }

  // 更新状态
  await prisma.story.update({
    where: { id: storyId },
    data: { status: "SPLITTING" },
  });

  const textProvider = createTextProvider();
  const chapterDrafts = await textProvider.splitChapters(story.polishedContent, {
    count: chapterCount ?? 8,
  });

  // 删除旧章节，写入新章节
  await prisma.chapter.deleteMany({ where: { storyId } });

  const chapters = await prisma.$transaction(
    chapterDrafts.map((draft, index) =>
      prisma.chapter.create({
        data: {
          storyId,
          orderIndex: index,
          title: draft.title,
          content: draft.content,
          imagePrompt: draft.imagePrompt,
        },
      })
    )
  );

  await prisma.story.update({
    where: { id: storyId },
    data: { status: "READY" },
  });

  return NextResponse.json({ chapters });
}
