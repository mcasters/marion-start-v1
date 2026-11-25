import React, { useState } from "react";
import { GalleryData, Layout } from "~/lib/type";
import s from "./gallery.module.css";
import Lightbox from "~/components/image/lightbox/lightbox";
import { IMAGE_SIZES } from "~/constants/image";

interface Props {
  galleryData: GalleryData;
}

export default function Gallery({ galleryData }: Props) {
  const [index, setIndex] = useState(-1);
  const rowHeight_sm = IMAGE_SIZES[Layout.GALLERY].HEIGHT.small;
  const rowHeight_md = IMAGE_SIZES[Layout.GALLERY].HEIGHT.large;
  const cssVars = {
    "--gallery-h-sm": `${rowHeight_sm}vh`,
    "--gallery-h-md": `${rowHeight_md}vh`,
  } as React.CSSProperties;

  return (
    <>
      <div className={s.container}>
        {galleryData.galleryImages.map((image, i) => {
          const ratio = image.width / image.height;
          return (
            <img
              key={i}
              sizes={`auto, (max-width: 768px) ${(ratio * rowHeight_sm).toFixed(0)}vh, ${(ratio * rowHeight_md).toFixed(0)}vh`}
              srcSet={`/images/${image.type}/sm/${image.filename} 384w, /images/${image.type}/md/${image.filename} 640w`}
              src={`/images/${image.type}/sm/${image.filename}`}
              alt={image.alt}
              width={image.width}
              height={image.height}
              className={s.image}
              style={cssVars}
              onClick={() => setIndex(i)}
              title="Agrandir"
              loading="lazy"
              decoding="async"
            />
          );
        })}
      </div>
      <Lightbox
        slides={galleryData.slides}
        index={index}
        onClose={() => setIndex(-1)}
      />
    </>
  );
}
