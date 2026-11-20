import React, { useMemo, useState } from "react";
import { Item } from "~/lib/type";
import s from "./gallery.module.css";
import Lightbox from "~/components/image/lightbox/lightbox";
import { KEY_META } from "~/constants/admin";
import { rootRouteId, useRouteContext } from "@tanstack/react-router";
import { TYPE } from "~/db/schema";
import { getSlides } from "~/utils/imageUtils";

interface Props {
  items: Item[];
}

export default function Gallery({ items }: Props) {
  const { metas } = useRouteContext({ from: rootRouteId });
  const [index, setIndex] = useState(-1);
  const owner = metas.get(KEY_META.OWNER);
  const alt =
    items[0].type === TYPE.POST
      ? `Photo du post "${items[0].title}" de ${owner}`
      : `${items[0].title} - ${items[0].type} de ${owner}`;
  const slides = useMemo(
    () => getSlides(items, alt, items[0].type !== TYPE.POST),
    [items],
  );
  const smallHeight = 20;
  const largeHeight = 35;

  const cssVars = {
    "--gallery-h-sm": `${smallHeight}vh`,
    "--gallery-h-md": `${largeHeight}vh`,
  } as React.CSSProperties;

  return (
    <>
      <div className={s.container}>
        {items.map((item, i) =>
          item.images.map((image, ii) => {
            const ratio = image.width / image.height;
            return (
              <img
                key={`${i}-${ii}`}
                sizes={`auto, (max-width: 768px) ${(ratio * smallHeight).toFixed(0)}vh, ${(ratio * largeHeight).toFixed(0)}vh`}
                srcSet={`/images/${item.type}/sm/${image.filename} 384w, /images/${item.type}/md/${image.filename} 640w`}
                src={`/images/${item.type}/sm/${image.filename}`}
                alt={alt}
                width={image.width}
                height={image.height}
                className={s.image}
                style={cssVars}
                onClick={() => setIndex(i)}
                title="Agrandir"
                loading="lazy"
              />
            );
          }),
        )}
      </div>
      <Lightbox slides={slides} index={index} onClose={() => setIndex(-1)} />
    </>
  );
}
