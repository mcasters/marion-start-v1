import type { ComponentProps } from "react";
import React from "react";
import s from "./responsiveImage.module.css";

interface FormattedImageProps extends ComponentProps<"img"> {
  folder: string;
  filename: string;
  width: number;
  height: number;
  displayW: { small: number; large: number };
  displayH: { small: number; large: number };
  setIndex?: () => void;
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
  setIndex,
  withLightbox = true,
  location,
  priority = false,
  ...props
}: FormattedImageProps) {
  const isLandscape = width / height >= 1.03;
  const ratio = width / height;

  const smallSize = isLandscape
    ? `${displayW.small}vw`
    : `min(100vw, ${(displayH.small * ratio).toFixed(0)}vh)`;

  const largeSize = isLandscape
    ? `${displayW.large}vw`
    : `min(100vw, ${(displayH.large * ratio).toFixed(0)}vh)`;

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
      className={`${s.responsiveImg} ${location ? s[location] : ""}`}
      sizes={`${priority ? "" : "auto"}, (max-width: 768px) ${smallSize}, ${largeSize}`}
      srcSet={`/images/${folder}/sm/${filename} 384w, /images/${folder}/md/${filename} 640w`}
      src={`/images/${folder}/sm/${filename}`}
      width={width}
      height={height}
      style={cssVars}
      alt={props.alt}
      onClick={setIndex}
      title={withLightbox ? "Agrandir" : ""}
      fetchPriority={priority ? "high" : "auto"}
      loading={priority ? "eager" : "lazy"}
    />
  );
}
