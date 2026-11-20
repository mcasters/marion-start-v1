import React, { useState } from "react";
import Lightbox from "~/components/image/lightbox/lightbox";
import s from "./responsiveImage.module.css";
import { IMAGE } from "~/constants/image";

interface Props {
  folder: string;
  filename: string;
  width: number;
  height: number;
  alt: string;
  displayMaxVW: { small: number; large: number };
  displayMaxVH: { small: number; large: number };
  withLightbox?: boolean;
  title?: string;
  year?: number;
}
export default function FormattedPhoto({
  folder,
  filename,
  width,
  height,
  alt,
  displayMaxVW,
  displayMaxVH,
  withLightbox = false,
  title,
  year,
}: Props) {
  const isLandscape = width / height >= 1.03;
  const [index, setIndex] = useState(-1);
  const ratio = width / height;

  const smallSize = isLandscape
    ? `${displayMaxVW.small}vw`
    : `min(100vw, ${(displayMaxVH.small * ratio).toFixed(1)}vh)`;

  const largeSize = isLandscape
    ? `${displayMaxVW.large}vw`
    : `min(100vw, ${(displayMaxVH.large * ratio).toFixed(1)}vh)`;

  const cssVars = {
    "--w-sm": isLandscape ? `${displayMaxVW.small}vw` : "auto",
    "--h-sm": !isLandscape ? `${displayMaxVH.small}vh` : "auto",
    "--w-md": isLandscape ? `${displayMaxVW.large}vw` : "auto",
    "--h-md": !isLandscape ? `${displayMaxVH.large}vh` : "auto",
    cursor: withLightbox ? "pointer" : undefined,
  } as React.CSSProperties;

  return (
    <>
      <div style={{ textAlign: "center" }}>
        <img
          className={s.responsiveImg}
          sizes={`(max-width: 767px) ${smallSize}, ${largeSize}`}
          srcSet={`/images/${folder}/sm/${filename} 384w, /images/${folder}/md/${filename} 640w`}
          src={`/images/${folder}/md/${filename}`}
          width={width}
          height={height}
          style={cssVars}
          alt={alt}
          onClick={() => setIndex(0)}
          title={withLightbox ? "Agrandir" : ""}
        />
      </div>
      {withLightbox && (
        <Lightbox
          slides={[
            {
              src: `/images/${folder}/${filename}`,
              alt,
              width,
              height,
              srcSet: [
                {
                  src: `/images/${folder}/sm/${filename}`,
                  width: IMAGE.SM_PX,
                  height: IMAGE.SM_PX / ratio,
                },
                {
                  src: `/images/${folder}/md/${filename}`,
                  width: IMAGE.MD_PX,
                  height: IMAGE.MD_PX / ratio,
                },
                {
                  src: `/images/${folder}/${filename}`,
                  width: 1200,
                  height: 800,
                },
              ],
              imageFit: "contain",
              title,
              year,
            },
          ]}
          index={index}
          onClose={() => setIndex(-1)}
        />
      )}
    </>
  );
}
