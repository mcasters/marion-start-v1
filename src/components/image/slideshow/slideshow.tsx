import { HomeLayout, Image } from "~/utils/type";
import { useEffect, useMemo, useState } from "react";
import { getHomeLayout } from "~/utils/commonUtils";
import useWindowRect from "~/components/hooks/useWindowRect";
import { DEVICE } from "~/constants/image";
import s from "~/components/image/slideshow/slideshow.module.css";
import ArrowPrev from "~/components/icons/arrowPrev";
import ArrowNext from "~/components/icons/arrowNext";
import { rootRouteId, useRouteContext } from "@tanstack/react-router";

type Props = {
  images: Image[];
};

export default function Slideshow({ images }: Props) {
  const { metas } = useRouteContext({ from: rootRouteId });
  const isPlainHomeLayout = getHomeLayout(metas) === HomeLayout.PLAIN;
  const window = useWindowRect();
  const isSmall = window.innerWidth < DEVICE.SMALL;
  const isLandscape = window.innerWidth / window.innerHeight > 1.02;
  const [active, setActive] = useState(0);
  const imagesToDisplay = useMemo(() => {
    return isLandscape
      ? images.filter((i) => !i.isMain)
      : images.filter((i) => i.isMain);
  }, [isLandscape, images]);

  useEffect(() => {
    if (imagesToDisplay.length > 0) {
      const interval = setInterval(() => {
        onNext();
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [imagesToDisplay]);

  const onPrev = () =>
    setActive((active) => Math.abs((active - 1) % imagesToDisplay.length));

  const onNext = () =>
    setActive((active) => (active + 1) % imagesToDisplay.length);

  return (
    <div className={s.slideContainer}>
      {imagesToDisplay.map((image, i) => (
        <img
          key={image.filename}
          alt="Image d'accueil"
          sizes={`100vw`}
          srcSet={`/images/miscellaneous/sm/${image.filename} 384w, /images/miscellaneous/md/${image.filename} 640w, /images/miscellaneous/${image.filename} ${image.width}w`}
          src={`/images/md/${image.filename}`}
          width={image.width}
          height={image.height}
          className={`${isPlainHomeLayout ? s.plainSlide : s.slide} ${active === i ? s.active : ""}`}
          loading="eager"
          decoding="sync"
          fetchPriority={`${i === 0 ? "high" : "auto"}`}
        />
      ))}
      {!isSmall && imagesToDisplay.length > 1 && (
        <>
          <button
            className={`${s.prev} iconButton`}
            onClick={onPrev}
            aria-label="Image précédente"
            title="Image précédente"
          >
            <ArrowPrev width={60} height={60} />
          </button>
          <button
            className={`${s.next} iconButton`}
            onClick={onNext}
            aria-label="Image suivante"
            title="Image suivante"
          >
            <ArrowNext width={60} height={60} />
          </button>
        </>
      )}
    </div>
  );
}
