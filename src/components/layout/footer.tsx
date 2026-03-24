// 底部页脚组件
import Link from "next/link";
import { BookOpen } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t bg-gray-50 mt-auto">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-gray-600">
            <BookOpen className="w-5 h-5 text-rose-500" />
            <span className="font-medium">两支画笔</span>
            <span className="text-sm">— 用 AI 珍藏你的爱情故事</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-gray-500">
            <Link href="/gallery" className="hover:text-gray-700 transition-colors">
              绘本画廊
            </Link>
            <a
              href="https://github.com/your-username/two-brushes"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-gray-700 transition-colors"
            >
              GitHub
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
