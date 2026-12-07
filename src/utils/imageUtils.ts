import {
  GalleryData,
  GalleryImage,
  Image,
  Infos,
  Slide,
  Work,
} from "~/utils/type";
import { IMAGE } from "~/constants/image";
import { TYPE } from "~/db/schema";

export const splitImages = (
  tab: Image[],
): { mainImages: Image[]; images: Image[] } => {
  const mainImages: Image[] = new Array(1);
  const images: Image[] = new Array(tab.length);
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

export const getGalleryDataForWork = (
  items: Work[],
  owner: string | undefined,
): GalleryData => {
  let totalImages = 0;
  for (let i = 0; i < items.length; i++) {
    totalImages += items[i].images.length;
  }

  const slides: Slide[] = new Array(totalImages);
  const galleryImages: GalleryImage[] = new Array(totalImages);

  let cursor = 0;

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const images = item.images;
    const length = images.length;

    if (length === 0) continue;

    const infos = { work: item };
    const type = item.type;
    const alt = `${item.title} - ${type} de ${owner}`;

    for (let j = 0; j < length; j++) {
      const image = images[j];
      slides[cursor] = getSlide(type, image, alt, infos);
      galleryImages[cursor] = {
        filename: image.filename,
        width: image.width,
        height: image.height,
        alt,
        type,
      };
      cursor++;
    }
  }
  return { galleryImages, slides };
};

export const getGalleryDataForPost = (
  images: Image[],
  alt: string,
  infos: Infos,
): GalleryData => {
  const length = images.length;
  const slides: Slide[] = new Array(length);
  const galleryImages: GalleryImage[] = new Array(length);
  const type = TYPE.POST;

  for (let i = 0; i < length; i++) {
    const image = images[i];
    slides.push(getSlide(type, image, alt, infos));
    galleryImages.push({
      filename: image.filename,
      width: image.width,
      height: image.height,
      alt,
      type,
    });
  }
  return { galleryImages, slides };
};

export const getSlidesWithShortInfo = (
  images: Image[],
  alt: string,
  infos: Infos,
  type: TYPE.POST | TYPE.PAINTING | TYPE.DRAWING | TYPE.SCULPTURE,
): Slide[] => {
  const slides: Slide[] = new Array(images.length);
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
