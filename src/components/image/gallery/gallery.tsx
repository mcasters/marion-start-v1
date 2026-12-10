import React, { lazy, Suspense, useMemo, useState } from "react";
import { Item, Layout, Work } from "~/utils/type";
import s from "./gallery.module.css";
import { IMAGE_SIZES } from "~/constants/image";
import { rootRouteId, useRouteContext } from "@tanstack/react-router";
import { KEY_META } from "~/constants/admin";
import { getSlide } from "~/utils/imageUtils";
import { TYPE } from "~/db/schema";

const Lightbox = lazy(() => import("~/components/image/lightbox/lightbox"));

interface Props {
  items: Item[];
}

export default function Gallery({ items }: Props) {
  const { metas } = useRouteContext({ from: rootRouteId });
  const owner = metas.get(KEY_META.OWNER);
  const [index, setIndex] = useState<number>(-1);
  const rowHeight_sm = IMAGE_SIZES[Layout.GALLERY].HEIGHT.small;
  const rowHeight_md = IMAGE_SIZES[Layout.GALLERY].HEIGHT.large;
  const cssVars = {
    "--gallery-h-sm": `${rowHeight_sm}vh`,
    "--gallery-h-md": `${rowHeight_md}vh`,
  } as React.CSSProperties;

  let globalImageIndex = 0;

  const slides = useMemo(() => {
    return items.flatMap((item) =>
      item.images.map((image) =>
        getSlide(
          item.type,
          image,
          `${item.title} - ${item.type} de ${owner}`,
          item.type === TYPE.POST
            ? {
                title: item.title,
                year: item.date.getFullYear(),
              }
            : { work: item as Work },
        ),
      ),
    );
  }, items);

  return (
    <>
      <div className={s.container}>
        {items.map((item) =>
          item.images.map((image) => {
            const ratio = image.width / image.height;
            const widthSm = Math.round(ratio * rowHeight_sm);
            const widthMd = Math.round(ratio * rowHeight_md);
            const currentIndex = globalImageIndex++;
            return (
              <img
                key={image.filename}
                src={`/images/${item.type}/sm/${image.filename}`}
                srcSet={`/images/${item.type}/sm/${image.filename} 384w, /images/${item.type}/md/${image.filename} 640w`}
                sizes={`(max-width: 768px) ${widthSm}vh, ${widthMd}vh`}
                alt={`${item.title} - ${item.type} de ${owner}`}
                width={image.width}
                height={image.height}
                className={s.image}
                style={cssVars}
                onClick={() => setIndex(currentIndex)}
                title="Agrandir"
                loading={"lazy"}
                decoding={"async"}
              />
            );
          }),
        )}
      </div>
      <Suspense fallback={null}>
        <Lightbox slides={slides} index={index} onClose={() => setIndex(-1)} />
      </Suspense>
    </>
  );
}
