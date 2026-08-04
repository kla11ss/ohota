export function Photo({
  avifSrcSet,
  base,
  mobileBase,
  pictureClassName,
  sizes,
  webpSrcSet,
  ...imageProps
}) {
  return (
    <picture className={pictureClassName}>
      {mobileBase ? (
        <>
          <source
            media="(max-width: 700px)"
            srcSet={`${mobileBase}.avif`}
            type="image/avif"
          />
          <source
            media="(max-width: 700px)"
            srcSet={`${mobileBase}.webp`}
            type="image/webp"
          />
        </>
      ) : null}
      <source srcSet={avifSrcSet ?? `${base}.avif`} sizes={sizes} type="image/avif" />
      <img
        src={`${base}.webp`}
        srcSet={webpSrcSet}
        sizes={sizes}
        decoding="async"
        {...imageProps}
      />
    </picture>
  );
}
