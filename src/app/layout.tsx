import type { Metadata } from 'next';
import { Inspector } from 'react-dev-inspector';
import './globals.css';

export const metadata: Metadata = {
  title: '简历工坊 - AI 简历生成与优化',
  description:
    '智能简历生成与优化工具，AI 驱动亮点提取，专业排版，一键导出 PDF',
  keywords: [
    '简历生成',
    '简历优化',
    'AI 简历',
    'PDF 简历',
    '求职',
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const isDev = process.env.COZE_PROJECT_ENV === 'DEV';

  return (
    <html lang="zh-CN">
      <body className={`antialiased`}>
        {isDev && <Inspector />}
        {children}
      </body>
    </html>
  );
}
