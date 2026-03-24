// Claude API 文本提供商实现
import Anthropic from "@anthropic-ai/sdk";
import type {
  TextAIProvider,
  PolishOptions,
  SplitOptions,
  ChapterDraft,
} from "../types";

export class ClaudeTextProvider implements TextAIProvider {
  readonly name = "claude";
  private client: Anthropic;

  constructor() {
    this.client = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });
  }

  // 润色故事
  async polishStory(rawContent: string, options?: PolishOptions): Promise<string> {
    const perspective = options?.perspective === "third" ? "第三人称" : "第一人称";
    const style = options?.style === "casual" ? "温馨日常" : "富有文学性";

    const message = await this.client.messages.create({
      model: "claude-opus-4-5",
      max_tokens: 4096,
      messages: [
        {
          role: "user",
          content: `你是一位擅长爱情故事创作的文学作家。请将以下用户描述的爱情故事润色为${style}的叙事文本，使用${perspective}叙述，保留所有关键情节和细节，增强感染力和文学性。只返回润色后的故事文本，不要添加任何解释。

原始故事：
${rawContent}`,
        },
      ],
    });

    const content = message.content[0];
    if (content.type !== "text") throw new Error("意外的响应类型");
    return content.text;
  }

  // 拆分章节
  async splitChapters(content: string, options?: SplitOptions): Promise<ChapterDraft[]> {
    const count = options?.count ?? 8;

    const message = await this.client.messages.create({
      model: "claude-opus-4-5",
      max_tokens: 8192,
      messages: [
        {
          role: "user",
          content: `请将以下爱情故事拆分为 ${count} 个章节，每个章节包含：标题、正文内容、以及一段用于 AI 绘图的英文场景描述（imagePrompt）。

imagePrompt 要求：
- 用英文描述该章节的核心视觉场景
- 包含人物动作、环境、氛围、光线等视觉元素
- 不超过 100 个英文单词
- 不要包含人物的具体姓名

请严格按照以下 JSON 格式返回，不要添加任何其他内容：
[
  {
    "title": "章节标题",
    "content": "章节正文内容",
    "imagePrompt": "English scene description for AI image generation"
  }
]

故事内容：
${content}`,
        },
      ],
    });

    const text = message.content[0];
    if (text.type !== "text") throw new Error("意外的响应类型");

    // 提取 JSON 内容
    const jsonMatch = text.text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) throw new Error("无法解析章节 JSON");

    return JSON.parse(jsonMatch[0]) as ChapterDraft[];
  }
}
