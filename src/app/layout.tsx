import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "我也想 | I Want Too",
  description: "在宇宙中探索别人，在世界树里记录自己。"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>
        <div className="app-shell">
          <header className="ghost-topbar">
            <Link href="/" className="brand" aria-label="回到探索">
              <span className="brand-mark" aria-hidden="true">☆</span>
              <span className="brand-copy">
                <strong>我也想</strong>
                <small>平行人生探索器</small>
              </span>
            </Link>
            <span className="mode-nav" aria-hidden="true" />
            <Link href="/pocket" className="login-link" aria-label="登录">
              <span aria-hidden="true">↪</span>
              登录
            </Link>
          </header>

          <main>{children}</main>

          <nav className="ghost-bottom-nav" aria-label="主导航">
            <Link href="/" className="nav-link nav-explore">探索</Link>
            <Link href="/publish" className="publish-button" aria-label="发布愿望">
              +
            </Link>
            <Link href="/pocket" className="nav-link nav-pocket">口袋</Link>
          </nav>
        </div>
      </body>
    </html>
  );
}
