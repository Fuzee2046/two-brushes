// DeepSeek 文本提供商实现
// DeepSeek API 兼容 OpenAI 格式，直接复用 openai SDK
import OpenAI from "openai";
import type { TextAIProvider, PolishOptions, SplitOptions, ChapterDraft } from "../types";

export class DeepSeekTextProvider implements TextAIProvider {
  readonly name = "deepseek";
  private client: OpenAI;

  constructor() {
    this.client = new OpenAI({
      apiKey: process.env.DEEPSEEK_API_KEY,
      baseURL: "https://api.deepseek.com",
    });
  }

  async polishStory(rawContent: string, options?: PolishOptions): Promise<string> {
    const perspective = options?.perspective === "third" ? "第三人称" : "第一人称";
    const style = options?.style === "casual" ? "温馨日常" : "富有文学性";

    const res = await this.client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "user",
          content: `你是一位擅长爱情故事创作的文学作家。请将以下用户描述的爱情故事润色为${style}的叙事文本，使用${perspective}叙述，保留所有关键情节和细节，增强感染力和文学性。只返回润色后的故事文本，不要添加任何解释。\n\n原始故事：\n${rawContent}`,
        },
      ],
    });

    return res.choices[0].message.content ?? "";
  }

  async splitChapters(content: string, options?: SplitOptions): Promise<ChapterDraft[]> {
    const count = options?.count ?? 8;

    const res = await this.client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "user",
          content: `请将以下爱情故事拆分为 ${count} 个章节，每个章节包含：标题、正文内容、以及一段用于 AI 绘图的英文场景描述（imagePrompt）。\n\nimagePrompt 要求：\n- 用英文描述该章节的核心视觉场景\n- 包含人物动作、环境、氛围、光线等视觉元素\n- 不超过 100 个英文单词\n- 不要包含人物的具体姓名\n\n请严格按照以下 JSON 格式返回，不要添加任何其他内容：\n[\n  {\n    "title": "章节标题",\n    "content": "章节正文内容",\n    "imagePrompt": "English scene description for AI image generation"\n  }\n]\n\n故事内容：\n${content}`,
        },
      ],
    });

    const text = res.choices[0].message.content ?? "";
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) throw new Error("无法解析章节 JSON");
    return JSON.parse(jsonMatch[0]) as ChapterDraft[];
  }
}
