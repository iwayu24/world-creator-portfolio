import { getPhotos } from "@/lib/content";
import { SubPageShell } from "@/components/rpg-ui/SubPageShell";
import { PhotoGalleryClient } from "@/components/gallery/PhotoGalleryClient";

export default function PhotoPage() {
  const photos = getPhotos();

  return (
    <SubPageShell
      badge="PHOTO STUDIO"
      title="写真館（ドット絵 × 高解像度ビューア）"
      subtitle="趣味で撮影した風景写真をドット絵の額縁に展示しています。気になる絵をクリックして、実写の光を覗いてみてください。"
    >
      <PhotoGalleryClient photos={photos} />
    </SubPageShell>
  );
}
