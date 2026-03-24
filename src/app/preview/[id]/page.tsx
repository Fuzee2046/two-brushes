// 绘本预览页 — 翻页预览完整绘本
"use client";

import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Download, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Chapter {
  id: string;
  orderIndex: number;
  title: string;
  content: string;
  images: { url: string; isSelected: boolean }[];
}

interface Story {
  id: string;
  title: string;
  chapters: Chapter[];
}

export default function PreviewPage() {
  const { id } = useParams<{ id: string }>();
  const [story, setStory] = useState<Story | null>(null);
  const [currentPage, setCurrentPage] = useState(0); // 0 = 封面
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const pageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch(`/api/stories/${id}`)
      .then((r) => r.json())
      .then(setStory)
      .finally(() => setLoading(false));
  }, [id]);

  // 导出 PDF：逐页截图合并
  async function handleExportPDF() {
    if (!story) return;
    setExporting(true);
    const { default: jsPDF } = await import("jspdf");
    const { default: html2canvas } = await import("html2canvas");
    const totalPages = story.chapters.length + 1;
    const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();

    for (let i = 0; i < totalPages; i++) {
      setCurrentPage(i);
      // 等待 DOM 更新
      await new Promise((r) => setTimeout(r, 300));
      if (!pageRef.current) continue;
      const canvas = await html2canvas(pageRef.current, { useCORS: true, scale: 2 });
      const imgData = canvas.toDataURL("image/jpeg", 0.9);
      if (i > 0) pdf.addPage();
      pdf.addImage(imgData, "JPEG", 0, 0, pageWidth, pageHeight);
    }

    pdf.save(`${story.title}.pdf`);
    setExporting(false);
  }

  if (loading || !story) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-gray-400">{loading ? "加载中..." : "故事不存在"}</div>
      </div>
    );
  }

  const totalPages = story.chapters.length + 1; // +1 封面
  const isFirstPage = currentPage === 0;
  const isLastPage = currentPage === totalPages - 1;

  // 当前章节（封面时为 null）
  const currentChapter = currentPage > 0 ? story.chapters[currentPage - 1] : null;
  const currentImage = currentChapter?.images.find((img) => img.isSelected);

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col">
      {/* 顶部工具栏 */}
      <div className="flex items-center justify-between px-6 py-4 bg-gray-800 text-white">
        <Link href={`/editor/${id}`}>
          <Button variant="ghost" size="sm" className="text-gray-300 hover:text-white gap-2">
            <ArrowLeft className="w-4 h-4" />
            返回编辑
          </Button>
        </Link>
        <span className="text-sm text-gray-400">
          {currentPage + 1} / {totalPages}
        </span>
        <Button variant="ghost" size="sm" className="text-gray-300 hover:text-white gap-2" onClick={handleExportPDF} disabled={exporting}>
          <Download className="w-4 h-4" />
          {exporting ? "导出中..." : "导出 PDF"}
        </Button>
      </div>

      {/* 绘本页面 */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div ref={pageRef} className="relative w-full max-w-2xl aspect-[3/4] bg-white rounded-2xl shadow-2xl overflow-hidden">
          {/* 封面页 */}
          {currentPage === 0 && (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-rose-100 to-rose-50 p-8">
              <div className="text-6xl mb-6">💕</div>
              <h1 className="text-3xl font-bold text-gray-900 text-center mb-4">
                {story.title}
              </h1>
              <p className="text-gray-500 text-sm">我们的爱情故事</p>
            </div>
          )}

          {/* 章节页 */}
          {currentChapter && (
            <div className="w-full h-full flex flex-col">
              {/* 插图区域（上半部分） */}
              <div className="flex-1 bg-gray-100">
                {currentImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={currentImage.url}
                    alt={currentChapter.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-300 text-sm">
                    暂无插图
                  </div>
                )}
              </div>
              {/* 文字区域（下半部分） */}
              <div className="p-6 bg-white" style={{ minHeight: "40%" }}>
                <h2 className="text-lg font-bold text-gray-900 mb-3">
                  {currentChapter.title}
                </h2>
                <p className="text-sm text-gray-600 leading-relaxed line-clamp-6">
                  {currentChapter.content}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 翻页控制 */}
      <div className="flex items-center justify-center gap-6 pb-8">
        <Button
          variant="ghost"
          size="lg"
          onClick={() => setCurrentPage((p) => p - 1)}
          disabled={isFirstPage}
          className="text-white hover:bg-gray-700 disabled:opacity-30"
        >
          <ChevronLeft className="w-6 h-6" />
        </Button>

        {/* 页码指示器 */}
        <div className="flex gap-1.5">
          {Array.from({ length: totalPages }).map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentPage(i)}
              className={`w-2 h-2 rounded-full transition-colors ${
                i === currentPage ? "bg-rose-400" : "bg-gray-600"
              }`}
            />
          ))}
        </div>

        <Button
          variant="ghost"
          size="lg"
          onClick={() => setCurrentPage((p) => p + 1)}
          disabled={isLastPage}
          className="text-white hover:bg-gray-700 disabled:opacity-30"
        >
          <ChevronRight className="w-6 h-6" />
        </Button>
      </div>
    </div>
  );
}
