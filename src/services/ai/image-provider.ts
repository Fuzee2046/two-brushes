// 图像 AI 工厂函数
import type { ImageAIProvider } from "./types";
import { WanxImageProvider } from "./providers/wanx-image";
import { DalleImageProvider } from "./providers/dalle-image";

export function createImageProvider(): ImageAIProvider {
  const provider = process.env.IMAGE_AI_PROVIDER ?? "wanx";

  switch (provider) {
    case "wanx":  return new WanxImageProvider();
    case "dalle": return new DalleImageProvider();
    default: throw new Error(`未知的图像 AI 提供商: ${provider}，支持的值：wanx | dalle`);
  }
}
