import { ArrowRight } from "@phosphor-icons/react";
import { galleryImages } from "../gallery.js";
import { Photo } from "./Photo.jsx";

const previewIds = new Set(["deer-water", "pier", "forest-route"]);
const previewImages = galleryImages.filter((image) => previewIds.has(image.id));

export function HomeGalleryPreview() {
  return (
    <section className="home-gallery-preview page-shell" id="home-gallery" aria-labelledby="home-gallery-title">
      <div className="home-gallery-preview__head">
        <div>
          <p className="section-label">Живые фотографии</p>
          <h2 id="home-gallery-title">Территория без постановки</h2>
        </div>
        <p>Вода, лесные маршруты и животные хозяйства — только настоящие кадры.</p>
      </div>

      <div className="home-gallery-preview__grid">
        {previewImages.map((image, index) => (
          <a className="home-gallery-preview__item" href="/gallery" key={image.id}>
            <Photo base={image.base} alt={image.alt} loading="lazy" />
            <span>{String(index + 1).padStart(2, "0")}</span>
          </a>
        ))}
      </div>

      <a className="text-link" href="/gallery">
        Открыть галерею <ArrowRight size={17} weight="regular" />
      </a>
    </section>
  );
}
