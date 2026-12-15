import type { ComponentProps } from "react";
import React from "react";
import s from "./responsiveImage.module.css";
import { IMAGE } from "~/constants/image";

interface FormattedImageProps extends ComponentProps<"img"> {
  folder: string;
  filename: string;
  width: number;
  height: number;
  displayW: { small: number; large: number };
  displayH: { small: number; large: number };
  onClick?: () => void;
  withLightbox?: boolean;
  location?: "left" | "right";
  priority?: boolean;
}

export default function FormattedImage({
  folder,
  filename,
  width,
  height,
  displayW,
  displayH,
  onClick,
  withLightbox = true,
  location,
  priority = false,
  ...props
}: FormattedImageProps) {
  const ratio = width / height;
  const isLandscape = ratio >= IMAGE.MIN_RATIO_LANDSCAPE;

  const smallSize = isLandscape
    ? `${displayW.small}vw`
    : `${Math.round(displayH.small * ratio)}vh`;

  const largeSize = isLandscape
    ? `${displayW.large}vw`
    : `${Math.round(displayH.large * ratio)}vh`;

  const cssVars = {
    "--w-sm": isLandscape ? `${displayW.small}vw` : "auto",
    "--h-sm": !isLandscape ? `${displayH.small}vh` : "auto",
    "--w-md": isLandscape ? `${displayW.large}vw` : "auto",
    "--h-md": !isLandscape ? `${displayH.large}vh` : "auto",
    cursor: withLightbox ? "pointer" : undefined,
  } as React.CSSProperties;

  return (
    <img
      key={props.key}
      src={`/images/${folder}/sm/${filename}`}
      srcSet={`/images/${folder}/sm/${filename} 384w, /images/${folder}/md/${filename} 640w`}
      sizes={`(max-width: 768px) ${smallSize}, ${largeSize}`}
      className={`${s.responsiveImg} ${location ? s[location] : ""}`}
      width={width}
      height={height}
      style={cssVars}
      alt={props.alt}
      onClick={onClick}
      title={withLightbox ? "Agrandir" : ""}
      loading={`${priority ? "eager" : "lazy"}`}
      decoding={`${priority ? "sync" : "async"}`}
    />
  );
}
