import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://shiguang-learning-city.steelycube2.chatgpt.site'),
  title:'拾光學城｜六上學習複習入口',
  description:'串連六上數學與國語互動複習遊戲，在學習街區完成任務並收藏城市居民公仔。',
  openGraph:{title:'拾光學城',description:'六上學習複習入口',images:['/og.png']},
  twitter:{card:'summary_large_image',title:'拾光學城',description:'六上學習複習入口',images:['/og.png']},
};
export default function RootLayout({children}:Readonly<{children:React.ReactNode}>){return <html lang="zh-Hant"><body>{children}</body></html>}
