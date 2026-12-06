import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const CONTENT_DIR = path.join(process.cwd(), "content");
const DIARY_DIR = path.join(CONTENT_DIR, "diary");

export interface ProfileData {
  name: string;
  title: string;
  tagline: string;
  bio: string;
  baseLocation: string;
  level: number;
  stats: { label: string; value: number; max: number }[];
  equipment: { slot: string; name: string }[];
  skills: { category: string; items: string[] }[];
  career: { period: string; title: string; desc: string }[];
  socials: { label: string; handle: string; url: string }[];
}

export interface WorkItem {
  id: string;
  title: string;
  subtitle: string;
  year: string;
  category: string;
  role: string;
  summary: string;
  highlights: string[];
  tech: string[];
  accent: string;
}

export interface PhotoItem {
  id: string;
  title: string;
  location: string;
  date: string;
  camera: string;
  lens: string;
  settings: string;
  story: string;
  hdSrc: string;
  pixelSrc: string;
}

export type DiaryCategory = "diary" | "photo" | "dev";

export interface DiaryPost {
  slug: string;
  title: string;
  date: string;
  category: DiaryCategory;
  tags: string[];
  coverPhotoId?: string;
  summary: string;
  content: string;
}

export function getProfile(): ProfileData {
  const raw = fs.readFileSync(path.join(CONTENT_DIR, "profile.json"), "utf-8");
  return JSON.parse(raw) as ProfileData;
}

export function getWorks(): WorkItem[] {
  const raw = fs.readFileSync(path.join(CONTENT_DIR, "works.json"), "utf-8");
  return JSON.parse(raw) as WorkItem[];
}

export function getPhotos(): PhotoItem[] {
  const raw = fs.readFileSync(path.join(CONTENT_DIR, "photos.json"), "utf-8");
  return JSON.parse(raw) as PhotoItem[];
}

export function getPhotoById(id: string): PhotoItem | undefined {
  return getPhotos().find((photo) => photo.id === id);
}

export function getAllDiaryPosts(): DiaryPost[] {
  if (!fs.existsSync(DIARY_DIR)) return [];

  const files = fs
    .readdirSync(DIARY_DIR)
    .filter((file) => file.endsWith(".mdx") || file.endsWith(".md"));

  const posts = files.map((file) => {
    const slug = file.replace(/\.(mdx|md)$/, "");
    const raw = fs.readFileSync(path.join(DIARY_DIR, file), "utf-8");
    const { data, content } = matter(raw);
    const category = (data.category as DiaryCategory) || "diary";

    return {
      slug,
      title: String(data.title || slug),
      date: String(data.date || ""),
      category,
      tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
      coverPhotoId: data.coverPhotoId ? String(data.coverPhotoId) : undefined,
      summary: String(data.summary || ""),
      content,
    } satisfies DiaryPost;
  });

  return posts.sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getDiaryPostBySlug(slug: string): DiaryPost | undefined {
  return getAllDiaryPosts().find((post) => post.slug === slug);
}
