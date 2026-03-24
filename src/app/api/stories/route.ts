// 故事 API — 创建和列表
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// 创建新故事
export async function POST(request: Request) {
  const { rawContent, title } = await request.json();

  if (!rawContent || rawContent.trim().length < 10) {
    return NextResponse.json({ error: "故事内容太短" }, { status: 400 });
  }

  // MVP 阶段：使用固定的匿名用户 ID，后续接入认证后替换
  const ANONYMOUS_USER_ID = "anonymous";

  // 确保匿名用户存在
  await prisma.user.upsert({
    where: { id: ANONYMOUS_USER_ID },
    update: {},
    create: { id: ANONYMOUS_USER_ID, email: "anonymous@twobrushes.app" },
  });

  const story = await prisma.story.create({
    data: {
      userId: ANONYMOUS_USER_ID,
      title: title ?? "我的爱情故事",
      rawContent: rawContent.trim(),
    },
  });

  return NextResponse.json({ id: story.id });
}

// 获取故事列表
export async function GET() {
  const stories = await prisma.story.findMany({
    orderBy: { createdAt: "desc" },
    select: { id: true, title: true, status: true, createdAt: true },
  });
  return NextResponse.json(stories);
}
