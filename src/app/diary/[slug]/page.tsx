import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ArrowLeft, Calendar } from "lucide-react";
import { getAllDiaryPosts, getDiaryPostBySlug, getPhotos } from "@/lib/content";
import { DiaryPixelPhoto } from "@/components/blog/DiaryPixelPhoto";
import { QuickCommandBar } from "@/components/rpg-ui/QuickCommandBar";

export async function generateStaticParams() {
  return getAllDiaryPosts().map((post) => ({ slug: post.slug }));
}

export default async function DiaryArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getDiaryPostBySlug(slug);
  if (!post) notFound();

  const photos = getPhotos();
  const photoMap = new Map(photos.map((p) => [p.id, p]));

  return (
    <div className="min-h-screen flex flex-col bg-[#faf7f0] text-[#16213e]">
      <header className="bg-[#0b1633] text-white px-4 sm:px-8 py-3 flex items-center justify-between border-b-2 border-[#1b2c59]">
        <Link
          href="/diary"
          className="font-pixel text-xs sm:text-sm text-slate-200 hover:text-rpg-gold flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>日誌一覧へもどる</span>
        </Link>
        <span className="font-pixel text-xs sm:text-sm text-rpg-gold">
          ADVENTURE LOG / {post.category.toUpperCase()}
        </span>
      </header>

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-8 py-6 sm:py-8 pb-32">
        <article className="rpg-window-light p-5 sm:p-8">
          <div className="flex flex-wrap items-center gap-3 pb-4 mb-5 border-b-2 border-[#0b1633]/15 text-xs text-slate-600">
            <span className="px-2.5 py-0.5 rounded-full bg-[#0b1633] text-white font-pixel uppercase">
              {post.category}
            </span>
            <span className="flex items-center gap-1 font-pixel">
              <Calendar className="w-3.5 h-3.5" />
              {post.date}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2 py-0.5 rounded bg-amber-100 text-amber-950 border border-amber-300"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>

          <h1 className="font-sans font-bold text-2xl sm:text-3xl text-[#0b1633] mb-6 leading-snug">
            {post.title}
          </h1>

          <div className="space-y-4 font-sans text-[15px] sm:text-base leading-8 text-slate-800">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              urlTransform={(url) => {
                if (
                  url.startsWith("pixelphoto:") ||
                  url.startsWith("/") ||
                  url.startsWith("http://") ||
                  url.startsWith("https://")
                ) {
                  return url;
                }
                return "";
              }}
              components={{
                h2: ({ children }) => (
                  <h2 className="mt-8 mb-3 font-pixel text-xl sm:text-2xl text-[#0b1633] border-l-4 border-[#0b1633] pl-3">
                    {children}
                  </h2>
                ),
                h3: ({ children }) => (
                  <h3 className="mt-6 mb-2 font-bold text-lg text-[#0b1633]">
                    {children}
                  </h3>
                ),
                p: ({ node, children }) => {
                  const first = node?.children?.[0];
                  if (
                    node?.children?.length === 1 &&
                    first &&
                    "tagName" in first &&
                    first.tagName === "img"
                  ) {
                    return <>{children}</>;
                  }
                  return <p className="leading-8">{children}</p>;
                },
                ol: ({ children }) => (
                  <ol className="list-decimal pl-6 space-y-2">{children}</ol>
                ),
                ul: ({ children }) => (
                  <ul className="list-disc pl-6 space-y-2">{children}</ul>
                ),
                code: ({ children }) => (
                  <code className="px-1.5 py-0.5 rounded bg-slate-200 text-[#0b1633] text-sm font-mono">
                    {children}
                  </code>
                ),
                img: ({ src, alt }) => {
                  const srcStr = typeof src === "string" ? src : "";
                  if (srcStr.startsWith("pixelphoto:")) {
                    const photoId = srcStr.replace("pixelphoto:", "").trim();
                    const photo = photoMap.get(photoId);
                    if (photo) {
                      return <DiaryPixelPhoto photo={photo} caption={alt} />;
                    }
                  }
                  return (
                    <img
                      src={srcStr}
                      alt={alt || ""}
                      className="my-4 rounded border-2 border-[#0b1633] max-w-full"
                    />
                  );
                },
              }}
            >
              {post.content}
            </ReactMarkdown>
          </div>
        </article>
      </main>

      <footer className="fixed bottom-2.5 inset-x-2 z-30 pointer-events-none">
        <div className="pointer-events-auto">
          <QuickCommandBar compact />
        </div>
      </footer>
    </div>
  );
}
