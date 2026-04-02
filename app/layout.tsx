import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: '대체투자 뉴스 | PE · 부동산 · 인프라',
  description: '사모펀드(PE/VC), 부동산, 인프라 등 대체투자 관련 최신 뉴스를 글로벌·국내 주요 매체에서 자동 수집합니다.',
  keywords: ['대체투자', '사모펀드', 'PE', 'VC', '부동산', '인프라', 'private equity', 'infrastructure'],
  openGraph: {
    title: '대체투자 뉴스',
    description: 'PE · 부동산 · 인프라 뉴스 대시보드',
    type: 'website',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('theme');if(t==='dark'||(t===null&&window.matchMedia('(prefers-color-scheme:dark)').matches)){document.documentElement.classList.add('dark');}}catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  )
}
