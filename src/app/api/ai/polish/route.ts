// AI 故事润色 API — 流式返回润色结果（SSE）
import { prisma } from "@/lib/prisma";
import { createTextProvider } from "@/services/ai/text-provider";

export async function POST(request: Request) {
  const { storyId } = await request.json();

  const story = await prisma.story.findUnique({ where: { id: storyId } });
  if (!story) {
    return new Response("故事不存在", { status: 404 });
  }

  // 更新状态为润色中
  await prisma.story.update({
    where: { id: storyId },
    data: { status: "POLISHING" },
  });

  const textProvider = createTextProvider();

  // 使用 ReadableStream 实现流式响应
  const stream = new ReadableStream({
    async start(controller) {
      try {
        const polished = await textProvider.polishStory(story.rawContent);

        // 将润色结果分块推送（模拟流式效果）
        const chunkSize = 50;
        for (let i = 0; i < polished.length; i += chunkSize) {
          controller.enqueue(new TextEncoder().encode(polished.slice(i, i + chunkSize)));
          // 短暂延迟，让前端能感受到流式效果
          await new Promise((resolve) => setTimeout(resolve, 20));
        }

        // 保存润色结果到数据库
        await prisma.story.update({
          where: { id: storyId },
          data: { polishedContent: polished, status: "DRAFT" },
        });
      } catch (error) {
        controller.error(error);
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Transfer-Encoding": "chunked",
    },
  });
}
