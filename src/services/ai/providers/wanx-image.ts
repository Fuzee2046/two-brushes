// 通义万相图像提供商实现
// 使用 DashScope API，异步任务模式（提交 -> 轮询 -> 获取结果）
import type { ImageAIProvider, ImageOptions, ImageResult } from "../types";
import { STYLE_PROMPTS } from "../types";

const BASE_URL = "https://dashscope.aliyuncs.com/api/v1";

export class WanxImageProvider implements ImageAIProvider {
  readonly name = "wanx";
  private apiKey: string;

  constructor() {
    this.apiKey = process.env.DASHSCOPE_API_KEY ?? "";
  }

  async generateImage(prompt: string, options: ImageOptions): Promise<ImageResult> {
    const stylePrefix = STYLE_PROMPTS[options.style] ?? STYLE_PROMPTS.watercolor;
    const fullPrompt = `${stylePrefix} ${prompt}`;

    // 第一步：提交异步任务
    const submitRes = await fetch(`${BASE_URL}/services/aigc/text2image/image-synthesis`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
        "X-DashScope-Async": "enable",
      },
      body: JSON.stringify({
        model: "wanx-v1",
        input: { prompt: fullPrompt },
        parameters: { size: "1024*1024", n: 1 },
      }),
    });

    const submitData = await submitRes.json();
    const taskId: string = submitData.output?.task_id;
    if (!taskId) throw new Error(`通义万相任务提交失败: ${JSON.stringify(submitData)}`);

    // 第二步：轮询任务状态（最多等 60 秒）
    for (let i = 0; i < 30; i++) {
      await new Promise((r) => setTimeout(r, 2000));

      const pollRes = await fetch(`${BASE_URL}/tasks/${taskId}`, {
        headers: { Authorization: `Bearer ${this.apiKey}` },
      });
      const pollData = await pollRes.json();
      const status: string = pollData.output?.task_status;

      if (status === "SUCCEEDED") {
        const url: string = pollData.output?.results?.[0]?.url;
        if (!url) throw new Error("通义万相未返回图片 URL");
        return { url };
      }

      if (status === "FAILED") {
        throw new Error(`通义万相任务失败: ${JSON.stringify(pollData)}`);
      }
    }

    throw new Error("通义万相任务超时（60秒）");
  }
}
