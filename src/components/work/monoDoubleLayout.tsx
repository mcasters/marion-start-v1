import s from "./monoDoubleLayout.module.css";
import { Layout, Work } from "~/utils/type";
import React, { lazy, useMemo, useState } from "react";
import { IMAGE_SIZES } from "~/constants/image";
import { getSizeText } from "~/utils/commonUtils";
import { getSlide } from "~/utils/imageUtils";
import FormattedImage from "~/components/image/formattedImage";

const Lightbox = lazy(() => import("~/components/image/lightbox/lightbox"));

interface Props {
  work: Work;
  layout: Layout.MONO | Layout.DOUBLE | Layout.SCULPTURE;
  owner: string | undefined;
  priority?: boolean;
}
export default function MonoDoubleLayout({
  work,
  layout,
  owner,
  priority = false,
}: Props) {
  const [index, setIndex] = useState(-1);
  const alt = `${work.title} - ${work.type} de ${owner}`;

  const slides = useMemo(() => {
    return work.images.map((image) =>
      getSlide(work.type, image, alt, {
        title: work.title,
        year: work.date.getFullYear(),
      }),
    );
  }, [work]);

  return (
    <article
      className={`${s.article} ${
        layout === Layout.MONO ? s.monoContainer : undefined
      }`}
    >
      <figure
        className={
          layout === Layout.SCULPTURE ? s.sculptureContainer : undefined
        }
      >
        {work.images.map((image, i) => {
          const location =
            layout !== Layout.SCULPTURE
              ? undefined
              : i % 2 === 0
                ? "left"
                : "right";
          return (
            <FormattedImage
              key={i}
              folder={work.type}
              filename={image.filename}
              width={image.width}
              height={image.height}
              displayW={IMAGE_SIZES[layout].WIDTH}
              displayH={IMAGE_SIZES[layout].HEIGHT}
              alt={alt}
              onClick={() => setIndex(i)}
              location={location}
              priority={priority}
            />
          );
        })}
        <Lightbox slides={slides} index={index} onClose={() => setIndex(-1)} />
      </figure>
      <figcaption>
        <WorkInfos work={work} isMono={layout === Layout.MONO} />
      </figcaption>
    </article>
  );
}

interface ImageInfosProps {
  work: Work;
  isMono: boolean;
}

const WorkInfos = ({ work, isMono }: ImageInfosProps) => {
  return (
    <figcaption>
      {!isMono && (
        <>
          <h2>{work.title}</h2>
          <p>
            {`${work.technique} - ${getSizeText(work)} - `}
            <time>{new Date(work.date).getFullYear()}</time>
          </p>
          {work.description !== "" && (
            <p>
              <br />
              {work.description}
            </p>
          )}
          {work.isToSell && (
            <p>
              <br />
              {work.price ? `Prix : ${work.price} euros` : "À vendre"}
            </p>
          )}
          {work.sold && (
            <p>
              <br />
              {work.price ? `Prix : ${work.price} euros - Vendu` : "Vendu"}
            </p>
          )}
        </>
      )}
      {isMono && (
        <>
          <h2>{work.title}</h2>
          <p>{work.technique}</p>
          <p>{getSizeText(work)}</p>
          <p>
            <time>{new Date(work.date).getFullYear()}</time>
          </p>
          {work.description !== "" && (
            <p>
              <br />
              {work.description}
            </p>
          )}
          {work.isToSell && (
            <p>
              <br />
              {work.price ? `Prix : ${work.price} euros` : "À vendre"}
            </p>
          )}
          {work.sold && (
            <p>
              <br />
              {work.price ? `Prix : ${work.price} euros - Vendu` : "Vendu"}
            </p>
          )}
        </>
      )}
    </figcaption>
  );
};
