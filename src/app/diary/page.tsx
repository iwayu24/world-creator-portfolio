import { getAllDiaryPosts, getPhotos } from "@/lib/content";
import { DiaryListClient } from "@/components/blog/DiaryListClient";

export default function DiaryPage() {
  const posts = getAllDiaryPosts();
  const photos = getPhotos();

  return <DiaryListClient posts={posts} photos={photos} />;
}
