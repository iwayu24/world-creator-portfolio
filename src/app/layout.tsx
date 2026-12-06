import type { Metadata } from "next";
import { DotGothic16, Noto_Sans_JP } from "next/font/google";
import "./globals.css";
import { PlayerProvider } from "@/lib/playerStore";

const dotGothic = DotGothic16({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-pixel",
  display: "swap",
});

const notoSansJp = Noto_Sans_JP({
  weight: ["400", "500", "700"],
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "World Creator Quest | 冒険者ポートフォリオ",
  description:
    "ドット絵の村を歩いて作品・高解像度写真・旅の日誌・RPGコマンドバトルを体験できる World Creator のポートフォリオサイト。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className={`${dotGothic.variable} ${notoSansJp.variable}`}>
      <body className="antialiased min-h-screen bg-[#0b1633] text-slate-100">
        <PlayerProvider>{children}</PlayerProvider>
      </body>
    </html>
  );
}
