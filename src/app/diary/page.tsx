import { getAllDiaryPosts, getPhotos } from "@/lib/content";
import { SubPageShell } from "@/components/rpg-ui/SubPageShell";
import { DiaryListClient } from "@/components/blog/DiaryListClient";

export default function DiaryPage() {
  const posts = getAllDiaryPosts();
  const photos = getPhotos();

  return (
    <SubPageShell
      badge="ADVENTURE LOG"
      title="旅の日誌（ブログ・日記）"
      subtitle="制作の裏話や写真撮影の記録を「ぼうけんのしょ」として綴っています。本文は長文でも読みやすいスタイルで表示しています。"
    >
      <DiaryListClient posts={posts} photos={photos} />
    </SubPageShell>
  );
}
