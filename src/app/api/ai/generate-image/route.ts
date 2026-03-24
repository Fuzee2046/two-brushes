// AI 插图生成 API — 逐章生成，SSE 推送进度
import { prisma } from "@/lib/prisma";
import { createImageProvider } from "@/services/ai/image-provider";

export async function POST(request: Request) {
  const { storyId, style } = await request.json();

  const story = await prisma.story.findUnique({
    where: { id: storyId },
    include: {
      chapters: { orderBy: { orderIndex: "asc" } },
      bookConfig: true,
    },
  });

  if (!story || story.chapters.length === 0) {
    return new Response("请先完成章节拆分", { status: 400 });
  }

  const imageStyle = style ?? story.bookConfig?.style ?? "watercolor";
  const imageProvider = createImageProvider();
  const total = story.chapters.length;

  // 更新状态
  await prisma.story.update({
    where: { id: storyId },
    data: { status: "GENERATING_IMAGES" },
  });

  const stream = new ReadableStream({
    async start(controller) {
      const encode = (data: object) =>
        controller.enqueue(new TextEncoder().encode(JSON.stringify(data) + "\n"));

      try {
        for (let i = 0; i < story.chapters.length; i++) {
          const chapter = story.chapters[i];
          encode({ current: i + 1, total, done: false });

          try {
            const result = await imageProvider.generateImage(chapter.imagePrompt, {
              style: imageStyle,
            });

            // 保存插图到数据库
            await prisma.image.create({
              data: {
                chapterId: chapter.id,
                url: result.url,
                provider: imageProvider.name,
                prompt: result.revisedPrompt ?? chapter.imagePrompt,
                isSelected: true,
              },
            });
          } catch {
            // 单张失败不阻塞整体，记录错误继续
            encode({ current: i + 1, total, done: false, error: `第 ${i + 1} 章插图生成失败` });
          }
        }

        // 更新故事状态为就绪
        await prisma.story.update({
          where: { id: storyId },
          data: { status: "READY" },
        });

        encode({ current: total, total, done: true });
      } catch (error) {
        controller.error(error);
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson",
      "Transfer-Encoding": "chunked",
    },
  });
}
