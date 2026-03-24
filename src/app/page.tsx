// 首页 — 产品介绍和入口
import Link from "next/link";
import { BookOpen, Sparkles, ImageIcon, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

// 功能特性列表
const features = [
  {
    icon: Sparkles,
    title: "AI 故事润色",
    desc: "将你的文字润色为富有文学性的叙事文本，保留所有珍贵细节",
  },
  {
    icon: BookOpen,
    title: "自动章节拆分",
    desc: "AI 智能将故事拆分为 6-12 个精彩章节，结构完整",
  },
  {
    icon: ImageIcon,
    title: "精美插图生成",
    desc: "为每个章节生成风格统一的精美插图，水彩、油画、动漫任你选",
  },
  {
    icon: Download,
    title: "导出永久珍藏",
    desc: "导出为 PDF 或图片包，随时翻阅，永久保存这段美好回忆",
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* 英雄区域 */}
      <section className="relative py-24 px-4 text-center bg-gradient-to-b from-rose-50 to-white overflow-hidden">
        <div className="max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-rose-100 text-rose-700 text-sm px-4 py-1.5 rounded-full mb-6">
            <Sparkles className="w-4 h-4" />
            <span>AI 驱动的爱情故事绘本</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
            把你们的故事
            <br />
            <span className="text-rose-500">变成一本绘本</span>
          </h1>
          <p className="text-lg text-gray-600 mb-10 max-w-xl mx-auto">
            只需描述你们的爱情故事，AI 会帮你润色文字、生成插图，
            制作成一本精美的故事绘本，永久珍藏这段美好回忆。
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/create">
              <Button size="lg" className="bg-rose-500 hover:bg-rose-600 text-white px-8">
                开始创作我的绘本
              </Button>
            </Link>
            <Link href="/gallery">
              <Button size="lg" variant="outline" className="px-8">
                查看示例绘本
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 功能特性 */}
      <section className="py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-4">
            从故事到绘本，只需四步
          </h2>
          <p className="text-center text-gray-500 mb-12">
            AI 全程辅助，让每个人都能拥有属于自己的爱情故事绘本
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <Card key={index} className="border-0 shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="w-12 h-12 bg-rose-100 rounded-xl flex items-center justify-center mb-4">
                    <feature.icon className="w-6 h-6 text-rose-500" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">{feature.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 行动召唤 */}
      <section className="py-20 px-4 bg-rose-50">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            你们的故事，值得被珍藏
          </h2>
          <p className="text-gray-600 mb-8">
            每一段爱情都是独一无二的，让 AI 帮你把它变成一本永恒的绘本。
          </p>
          <Link href="/create">
            <Button size="lg" className="bg-rose-500 hover:bg-rose-600 text-white px-10">
              立即开始创作
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
