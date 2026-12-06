import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ArrowLeft, Calendar } from "lucide-react";
import { getAllDiaryPosts, getDiaryPostBySlug, getPhotos } from "@/lib/content";
import { SubPageShell } from "@/components/rpg-ui/SubPageShell";
import { DiaryPixelPhoto } from "@/components/blog/DiaryPixelPhoto";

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
    <SubPageShell
      badge={`DIARY • ${post.category.toUpperCase()}`}
      title={post.title}
      subtitle={post.summary}
    >
      <div className="mb-4">
        <Link
          href="/diary"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-pixel text-sky-300 hover:text-rpg-gold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>日誌一覧へもどる</span>
        </Link>
      </div>

      <article className="rpg-window-light p-5 sm:p-8">
        <div className="flex flex-wrap items-center gap-3 pb-4 mb-6 border-b-2 border-rpg-navy/15 text-xs text-slate-600">
          <span className="px-2.5 py-0.5 rounded bg-rpg-navy text-rpg-gold font-pixel uppercase">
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
                <h2 className="mt-8 mb-3 font-pixel text-xl sm:text-2xl text-rpg-navy border-l-4 border-rpg-navy pl-3">
                  {children}
                </h2>
              ),
              h3: ({ children }) => (
                <h3 className="mt-6 mb-2 font-bold text-lg text-rpg-navy">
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
                <code className="px-1.5 py-0.5 rounded bg-slate-200 text-rpg-navy text-sm font-mono">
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
                    className="my-4 rounded border-2 border-rpg-navy max-w-full"
                  />
                );
              },
            }}
          >
            {post.content}
          </ReactMarkdown>
        </div>
      </article>
    </SubPageShell>
  );
}
