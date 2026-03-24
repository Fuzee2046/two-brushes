// 绘本编辑器页 — 章节编辑和插图生成
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Sparkles, Eye, ChevronRight, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

// 章节数据类型
interface Chapter {
  id: string;
  orderIndex: number;
  title: string;
  content: string;
  imagePrompt: string;
  images: { id: string; url: string; isSelected: boolean }[];
}

// 故事状态类型
interface Story {
  id: string;
  title: string;
  status: string;
  polishedContent: string | null;
  chapters: Chapter[];
}

export default function EditorPage() {
  const { id } = useParams<{ id: string }>();
  const [story, setStory] = useState<Story | null>(null);
  const [loading, setLoading] = useState(true);
  const [polishing, setPolishing] = useState(false);
  const [polishedText, setPolishedText] = useState("");
  const [generating, setGenerating] = useState(false);
  const [genProgress, setGenProgress] = useState({ current: 0, total: 0 });

  // 加载故事数据
  useEffect(() => {
    fetch(`/api/stories/${id}`)
      .then((r) => r.json())
      .then((data) => {
        setStory(data);
        if (data.polishedContent) setPolishedText(data.polishedContent);
      })
      .finally(() => setLoading(false));
  }, [id]);

  const [saving, setSaving] = useState(false);

  // 保存润色内容到数据库
  async function handleSave() {
    setSaving(true);
    await fetch(`/api/stories/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ polishedContent: polishedText }),
    });
    setSaving(false);
  }

  // AI 润色故事（SSE 流式）
  async function handlePolish() {
    setPolishing(true);
    setPolishedText("");
    const res = await fetch("/api/ai/polish", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ storyId: id }),
    });
    const reader = res.body?.getReader();
    const decoder = new TextDecoder();
    if (!reader) return;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      setPolishedText((prev) => prev + decoder.decode(value));
    }
    setPolishing(false);
  }

  // AI 拆分章节
  async function handleSplit() {
    const res = await fetch("/api/ai/split-chapters", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ storyId: id }),
    });
    const data = await res.json();
    setStory((prev) => prev ? { ...prev, chapters: data.chapters, status: "READY" } : prev);
  }

  // AI 生成所有插图（SSE 进度）
  async function handleGenerateImages() {
    setGenerating(true);
    const res = await fetch("/api/ai/generate-image", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ storyId: id }),
    });
    const reader = res.body?.getReader();
    const decoder = new TextDecoder();
    if (!reader) return;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      try {
        const event = JSON.parse(decoder.decode(value));
        setGenProgress({ current: event.current, total: event.total });
        if (event.done) {
          // 重新加载故事数据以获取最新插图
          const updated = await fetch(`/api/stories/${id}`).then((r) => r.json());
          setStory(updated);
        }
      } catch {
        // 忽略解析错误
      }
    }
    setGenerating(false);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-gray-400">加载中...</div>
      </div>
    );
  }

  if (!story) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-gray-400">故事不存在</div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* 顶部操作栏 */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{story.title}</h1>
          <Badge variant="secondary" className="mt-1 text-xs">
            {story.status}
          </Badge>
        </div>
        <div className="flex gap-3">
          {story.chapters.length > 0 && (
            <Link href={`/preview/${id}`}>
              <Button variant="outline" className="gap-2">
                <Eye className="w-4 h-4" />
                预览绘本
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* 步骤一：AI 润色 */}
      <section className="mb-8 p-6 border rounded-xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <span className="w-7 h-7 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center text-sm">1</span>
            AI 故事润色
          </h2>
          <Button
            onClick={handlePolish}
            disabled={polishing}
            size="sm"
            className="bg-rose-500 hover:bg-rose-600 text-white gap-2"
          >
            <Sparkles className="w-4 h-4" />
            {polishing ? "润色中..." : "开始润色"}
          </Button>
          {polishedText && (
            <Button
              onClick={handleSave}
              disabled={saving}
              size="sm"
              variant="outline"
              className="gap-2"
            >
              <Save className="w-4 h-4" />
              {saving ? "保存中..." : "保存"}
            </Button>
          )}
        </div>
        {polishedText && (
          <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-700 leading-relaxed whitespace-pre-wrap max-h-64 overflow-y-auto">
            {polishedText}
          </div>
        )}
      </section>

      {/* 步骤二：章节拆分 */}
      <section className="mb-8 p-6 border rounded-xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <span className="w-7 h-7 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center text-sm">2</span>
            章节拆分
          </h2>
          <Button
            onClick={handleSplit}
            disabled={!polishedText}
            size="sm"
            variant="outline"
            className="gap-2"
          >
            <ChevronRight className="w-4 h-4" />
            拆分章节
          </Button>
        </div>
        {story.chapters.length > 0 && (
          <div className="space-y-3">
            {story.chapters.map((chapter) => (
              <div key={chapter.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                <span className="text-xs text-gray-400 mt-1 w-6 text-center">{chapter.orderIndex + 1}</span>
                <div>
                  <p className="text-sm font-medium text-gray-800">{chapter.title}</p>
                  <p className="text-xs text-gray-500 mt-1 line-clamp-2">{chapter.content}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 步骤三：生成插图 */}
      <section className="p-6 border rounded-xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <span className="w-7 h-7 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center text-sm">3</span>
            AI 插图生成
          </h2>
          <Button
            onClick={handleGenerateImages}
            disabled={story.chapters.length === 0 || generating}
            size="sm"
            className="bg-rose-500 hover:bg-rose-600 text-white gap-2"
          >
            <Sparkles className="w-4 h-4" />
            {generating
              ? `生成中 ${genProgress.current}/${genProgress.total}`
              : "生成插图"}
          </Button>
        </div>
        {/* 插图预览网格 */}
        {story.chapters.some((c) => c.images?.length > 0) && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {story.chapters.map((chapter) => {
              const selectedImage = chapter.images.find((img) => img.isSelected);
              return selectedImage ? (
                <div key={chapter.id} className="aspect-square rounded-lg overflow-hidden bg-gray-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={selectedImage.url}
                    alt={chapter.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : null;
            })}
          </div>
        )}
      </section>
    </div>
  );
}
