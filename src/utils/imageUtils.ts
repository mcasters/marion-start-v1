import { Image, Infos, Slide } from "~/utils/type";
import { IMAGE } from "~/constants/image";
import { TYPE } from "~/db/schema";

export const splitImages = (
  tab: Image[],
): { mainImages: Image[]; images: Image[] } => {
  const mainImages: Image[] = [];
  const images: Image[] = [];
  for (const image of tab) {
    if (image.isMain) mainImages.push(image);
    else images.push(image);
  }
  return { mainImages, images };
};

export const getSlide = (
  type: TYPE.POST | TYPE.PAINTING | TYPE.DRAWING | TYPE.SCULPTURE,
  image: Image,
  alt: string,
  infos: Infos,
): Slide => {
  const ratio = image.width / image.height;
  return {
    src: `/images/${type}/${image.filename}`,
    srcSet: [
      {
        src: `/images/${type}/sm/${image.filename}`,
        width: IMAGE.SM_PX,
        height: Math.round(IMAGE.SM_PX / ratio),
      },
      {
        src: `/images/${type}/md/${image.filename}`,
        width: IMAGE.MD_PX,
        height: Math.round(IMAGE.MD_PX / ratio),
      },
      {
        src: `/images/${type}/${image.filename}`,
        width: image.width,
        height: image.height,
      },
    ],
    width: image.width,
    height: image.height,
    alt,
    imageFit: "contain",
    infos,
  };
};

export const getSlidesWithShortInfo = (
  images: Image[],
  alt: string,
  infos: Infos,
  type: TYPE.POST | TYPE.PAINTING | TYPE.DRAWING | TYPE.SCULPTURE,
): Slide[] => {
  const slides: Slide[] = [];
  images.forEach((image) => slides.push(getSlide(type, image, alt, infos)));
  return slides;
};

export const checkImageDimensions = async (file: File): Promise<boolean> => {
  const bmp = await createImageBitmap(file);
  const { width, height } = bmp;
  bmp.close();

  const isLandscape = width / height >= IMAGE.MIN_RATIO_LANDSCAPE;
  return isLandscape ? width >= IMAGE.MAX_PX : height >= IMAGE.MAX_PX;
};
