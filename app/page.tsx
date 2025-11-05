import Link from 'next/link';
import { SimpleTree } from '@/components/ui/simple-growth-tree';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-red-50">
      {/* Navigation Bar */}
      <nav className="relative z-10 flex items-center justify-between px-8 py-6">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-gradient-to-br from-amber-600 to-orange-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">AI</span>
          </div>
          <span className="text-amber-800 font-medium">Life Coach</span>
        </div>

        <div className="flex items-center space-x-6">
          <Link
            href="/chat"
            className="text-amber-700 hover:text-amber-900 transition-colors font-medium"
          >
            开始对话
          </Link>
          <Link
            href="/chat"
            className="bg-gradient-to-r from-amber-600 to-orange-600 text-white px-6 py-2 rounded-full hover:from-amber-700 hover:to-orange-700 transition-all duration-200 shadow-lg hover:shadow-xl font-medium"
          >
            立即体验
          </Link>
        </div>
      </nav>

      {/* Main Content */}
      <div className="flex items-center justify-center min-h-[calc(100vh-88px)]">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-7xl mx-auto px-8">

          {/* Left Side - Text Content */}
          <div className="flex flex-col justify-center space-y-8">
            <div className="space-y-6">
              <h1 className="text-6xl lg:text-7xl font-extralight tracking-wider leading-tight">
                <span className="bg-gradient-to-r from-amber-700 via-orange-600 to-red-600 bg-clip-text text-transparent font-serif">
                  AI LIFE
                </span>
                <br />
                <span className="bg-gradient-to-r from-orange-600 via-red-600 to-pink-600 bg-clip-text text-transparent font-serif">
                  COACH
                </span>
              </h1>

              <p className="text-xl text-amber-800/80 font-light leading-relaxed max-w-lg">
                智能生活指导平台，为您提供个性化的人生建议与成长支持
              </p>

              <div className="space-y-3 text-amber-700/70">
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                  <span className="font-light">职业发展规划</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                  <span className="font-light">情感健康管理</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                  <span className="font-light">目标设定与达成</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-pink-500 rounded-full"></div>
                  <span className="font-light">习惯养成指导</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                href="/chat"
                className="bg-gradient-to-r from-amber-600 to-orange-600 text-white px-8 py-4 rounded-full hover:from-amber-700 hover:to-orange-700 transition-all duration-200 shadow-lg hover:shadow-xl font-medium text-center"
              >
                开始您的成长之旅
              </Link>
              <button className="border border-amber-300 text-amber-700 px-8 py-4 rounded-full hover:bg-amber-50 transition-all duration-200 font-medium">
                了解更多
              </button>
            </div>
          </div>

          {/* Right Side - Tree Animation */}
          <div className="flex items-center justify-center">
            <div className="w-full h-[500px] lg:h-[600px] rounded-2xl overflow-hidden shadow-2xl">
              <SimpleTree className="w-full h-full" />
            </div>
            <div className="absolute bottom-4 right-4 text-xs text-amber-600/40 font-light pointer-events-none">
              点击树木观看新的生长
            </div>
          </div>

        </div>
      </div>

      {/* Floating Elements */}
      <div className="absolute top-20 left-20 w-16 h-16 bg-amber-200/20 rounded-full blur-xl"></div>
      <div className="absolute top-40 right-32 w-24 h-24 bg-orange-200/20 rounded-full blur-xl"></div>
      <div className="absolute bottom-20 left-32 w-20 h-20 bg-red-200/20 rounded-full blur-xl"></div>
    </div>
  );
}