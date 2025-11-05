import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'AI Life Coach - 智能生活教练',
  description: '基于AI的智能生活指导平台，提供职业发展、情感支持、目标设定、习惯养成等专业建议',
  keywords: ['AI', '生活教练', '职业发展', '情感支持', '目标设定', '习惯养成'],
  authors: [{ name: 'AI Life Coach Team' }],
}

export const viewport = 'width=device-width, initial-scale=1'

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN">
      <body className={inter.className}>
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
          {children}
        </div>
      </body>
    </html>
  )
}