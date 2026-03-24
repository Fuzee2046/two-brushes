// 文本 AI 工厂函数
import type { TextAIProvider } from "./types";
import { DeepSeekTextProvider } from "./providers/deepseek-text";
import { ClaudeTextProvider } from "./providers/claude-text";

export function createTextProvider(): TextAIProvider {
  const provider = process.env.TEXT_AI_PROVIDER ?? "deepseek";

  switch (provider) {
    case "deepseek": return new DeepSeekTextProvider();
    case "claude":   return new ClaudeTextProvider();
    default: throw new Error(`未知的文本 AI 提供商: ${provider}，支持的值：deepseek | claude`);
  }
}
