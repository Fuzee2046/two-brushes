// DALL-E 图像提供商实现
import OpenAI from "openai";
import type { ImageAIProvider, ImageOptions, ImageResult } from "../types";
import { STYLE_PROMPTS } from "../types";

export class DalleImageProvider implements ImageAIProvider {
  readonly name = "dalle";
  private client: OpenAI;

  constructor() {
    this.client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }

  // 生成插图
  async generateImage(prompt: string, options: ImageOptions): Promise<ImageResult> {
    const stylePrefix = STYLE_PROMPTS[options.style] ?? STYLE_PROMPTS.watercolor;
    const fullPrompt = `${stylePrefix} ${prompt}`;

    const response = await this.client.images.generate({
      model: "dall-e-3",
      prompt: fullPrompt,
      size: options.size ?? "1024x1024",
      quality: "standard",
      n: 1,
    });

    const image = response.data?.[0];
    if (!image?.url) throw new Error("图像生成失败：未返回 URL");

    return {
      url: image.url,
      revisedPrompt: image.revised_prompt,
    };
  }
}
