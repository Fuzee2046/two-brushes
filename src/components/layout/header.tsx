// 顶部导航栏组件
import Link from "next/link";
import { BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Header() {
  return (
    <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-bold text-xl">
          <BookOpen className="w-6 h-6 text-rose-500" />
          <span>两支画笔</span>
        </Link>

        {/* 导航链接 */}
        <nav className="hidden md:flex items-center gap-6 text-sm text-gray-600">
          <Link href="/gallery" className="hover:text-gray-900 transition-colors">
            绘本画廊
          </Link>
          <Link href="/create">
            <Button size="sm" className="bg-rose-500 hover:bg-rose-600 text-white">
              开始创作
            </Button>
          </Link>
        </nav>

        {/* 移动端菜单按钮 */}
        <Link href="/create" className="md:hidden">
          <Button size="sm" className="bg-rose-500 hover:bg-rose-600 text-white">
            开始创作
          </Button>
        </Link>
      </div>
    </header>
  );
}
