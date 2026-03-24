// AI 服务适配器接口定义
// 通过接口抽象，支持自由切换文本和图像 AI 提供商

// ===== 文本 AI 相关类型 =====

export interface PolishOptions {
  perspective?: "first" | "third"; // 叙事视角：第一人称 / 第三人称
  style?: "literary" | "casual";   // 文风：文学性 / 日常
}

export interface ChapterDraft {
  title: string;       // 章节标题
  content: string;     // 章节正文
  imagePrompt: string; // 给图像 AI 的场景描述提示词
}

export interface SplitOptions {
  count?: number; // 目标章节数，默认 8，范围 6-12
}

// 文本 AI 提供商接口
export interface TextAIProvider {
  readonly name: string;
  // 润色故事，返回文学性更强的版本
  polishStory(rawContent: string, options?: PolishOptions): Promise<string>;
  // 将润色后的故事拆分为章节数组
  splitChapters(content: string, options?: SplitOptions): Promise<ChapterDraft[]>;
}

// ===== 图像 AI 相关类型 =====

export type ImageSize = "1024x1024" | "1792x1024" | "1024x1792";

export interface ImageOptions {
  style: string;    // 插图风格（watercolor / oil / anime / sketch）
  size?: ImageSize; // 图片尺寸，默认 1024x1024
}

export interface ImageResult {
  url: string;          // 生成的图片 URL
  revisedPrompt?: string; // AI 修改后的实际提示词（DALL-E 会返回）
}

// 图像 AI 提供商接口
export interface ImageAIProvider {
  readonly name: string;
  // 根据提示词生成插图
  generateImage(prompt: string, options: ImageOptions): Promise<ImageResult>;
}

// ===== 风格配置 =====

// 各插图风格对应的提示词前缀
export const STYLE_PROMPTS: Record<string, string> = {
  watercolor: "watercolor painting style, soft colors, gentle brushstrokes, romantic atmosphere,",
  oil: "oil painting style, rich colors, textured brushwork, classical romantic,",
  anime: "anime illustration style, clean lines, vibrant colors, manga-inspired,",
  sketch: "pencil sketch style, black and white, delicate lines, minimalist,",
};

// 风格展示名称（中文）
export const STYLE_LABELS: Record<string, string> = {
  watercolor: "水彩画",
  oil: "油画",
  anime: "动漫插画",
  sketch: "素描",
};
