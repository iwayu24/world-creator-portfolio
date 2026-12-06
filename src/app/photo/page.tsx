import { getPhotos } from "@/lib/content";
import { PhotoGalleryClient } from "@/components/gallery/PhotoGalleryClient";

export default function PhotoPage() {
  const photos = getPhotos();

  return <PhotoGalleryClient photos={photos} />;
}
