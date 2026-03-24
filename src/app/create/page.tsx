// 故事创作页 — 用户输入爱情故事
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

// 引导式问答的问题列表
const guidedQuestions = [
  { id: "meet", label: "你们是怎么认识的？", placeholder: "描述你们相识的场景..." },
  { id: "heartbeat", label: "第一次心动是什么时候？", placeholder: "那个让你心跳加速的瞬间..." },
  { id: "date", label: "最难忘的一次约会是什么？", placeholder: "那次特别的约会..." },
  { id: "challenge", label: "你们经历过什么困难或考验吗？", placeholder: "一起走过的风雨..." },
  { id: "now", label: "现在你们的状态是怎样的？", placeholder: "此刻你们的故事..." },
];

type InputMode = "free" | "guided";

export default function CreatePage() {
  const router = useRouter();
  const [mode, setMode] = useState<InputMode>("free");
  const [freeText, setFreeText] = useState("");
  const [guidedAnswers, setGuidedAnswers] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 计算当前内容字数
  const wordCount =
    mode === "free"
      ? freeText.length
      : Object.values(guidedAnswers).join("").length;

  // 提交故事，跳转到编辑器
  async function handleSubmit() {
    const content =
      mode === "free"
        ? freeText
        : guidedQuestions
            .map((q) => `${q.label}\n${guidedAnswers[q.id] ?? ""}`)
            .join("\n\n");

    if (content.trim().length < 50) return;

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/stories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rawContent: content }),
      });
      const data = await res.json();
      router.push(`/editor/${data.id}`);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      {/* 页面标题 */}
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold text-gray-900 mb-3">讲述你们的故事</h1>
        <p className="text-gray-500">
          用文字描述你们的爱情故事，AI 会帮你将它变成一本精美绘本
        </p>
      </div>

      {/* 输入模式切换 */}
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setMode("free")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            mode === "free"
              ? "bg-rose-500 text-white"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          自由书写
        </button>
        <button
          onClick={() => setMode("guided")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            mode === "guided"
              ? "bg-rose-500 text-white"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          引导问答
        </button>
      </div>

      {/* 自由书写模式 */}
      {mode === "free" && (
        <div>
          <Textarea
            value={freeText}
            onChange={(e) => setFreeText(e.target.value)}
            placeholder="从你们相识的那一刻开始，讲述你们的爱情故事...&#10;&#10;建议包含：相识经过、心动瞬间、难忘约会、经历的困难、现在的状态等。字数越详细，生成的绘本越精彩。"
            className="min-h-64 text-base leading-relaxed resize-none"
          />
        </div>
      )}

      {/* 引导问答模式 */}
      {mode === "guided" && (
        <div className="space-y-6">
          {guidedQuestions.map((q, index) => (
            <div key={q.id}>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <span className="inline-flex items-center justify-center w-6 h-6 bg-rose-100 text-rose-600 rounded-full text-xs mr-2">
                  {index + 1}
                </span>
                {q.label}
              </label>
              <Textarea
                value={guidedAnswers[q.id] ?? ""}
                onChange={(e) =>
                  setGuidedAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                }
                placeholder={q.placeholder}
                className="min-h-24 resize-none"
              />
            </div>
          ))}
        </div>
      )}

      {/* 底部操作栏 */}
      <div className="flex items-center justify-between mt-6">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-400">{wordCount} 字</span>
          {wordCount >= 100 && (
            <Badge variant="secondary" className="text-xs bg-green-100 text-green-700">
              内容充足
            </Badge>
          )}
          {wordCount > 0 && wordCount < 100 && (
            <Badge variant="secondary" className="text-xs bg-yellow-100 text-yellow-700">
              建议至少 100 字
            </Badge>
          )}
        </div>
        <Button
          onClick={handleSubmit}
          disabled={wordCount < 50 || isSubmitting}
          className="bg-rose-500 hover:bg-rose-600 text-white gap-2"
        >
          {isSubmitting ? (
            <>
              <span className="animate-spin">⏳</span>
              创建中...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              开始 AI 创作
            </>
          )}
        </Button>
      </div>

      {/* 提示信息 */}
      <div className="mt-8 p-4 bg-blue-50 rounded-lg flex gap-3">
        <BookOpen className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-blue-700">
          <p className="font-medium mb-1">小提示</p>
          <p>故事越详细，生成的绘本越精彩。AI 会保留你描述的所有关键情节，并为每个场景生成对应的插图。</p>
        </div>
      </div>
    </div>
  );
}
