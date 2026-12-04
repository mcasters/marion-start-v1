import {
  GalleryData,
  GalleryImage,
  Image,
  Infos,
  Slide,
  Work,
} from "~/utils/type";
import { IMAGE } from "~/constants/image";
import { MESSAGE } from "~/constants/admin";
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

export const getGalleryDataForWork = (
  items: Work[],
  owner: string | undefined,
): GalleryData => {
  const slides: Slide[] = [];
  const galleryImages: GalleryImage[] = [];
  items.forEach((item) => {
    const infos = { work: item };
    const type = item.type;
    const alt = `${item.title} - ${type} de ${owner}`;
    item.images.forEach((image) => {
      slides.push(getSlide(type, image, alt, infos));
      galleryImages.push({
        filename: image.filename,
        width: image.width,
        height: image.height,
        alt,
        type,
      });
    });
  });
  return { galleryImages, slides };
};

export const getGalleryDataForPost = (
  images: Image[],
  alt: string,
  infos: Infos,
): GalleryData => {
  const slides: Slide[] = [];
  const galleryImages: GalleryImage[] = [];
  const type = TYPE.POST;

  images.forEach((image) => {
    slides.push(getSlide(type, image, alt, infos));
    galleryImages.push({
      filename: image.filename,
      width: image.width,
      height: image.height,
      alt,
      type,
    });
  });
  return { galleryImages, slides };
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

export const validateFile = async (
  file: File,
  increaseWeight: (arg0: number) => number,
  acceptSmallImage: boolean,
): Promise<{ message: string; isError: boolean }> => {
  const maxSizeMo = 30;
  const weight = increaseWeight(file.size);
  if (weight > maxSizeMo * 1024 * 1024) {
    return { message: MESSAGE.error_sizeUpload, isError: true };
  }

  if (!acceptSmallImage) {
    const bmp = await createImageBitmap(file);
    if (bmp.width < 2000) {
      bmp.close();
      return { message: MESSAGE.error_imageSize, isError: true };
    }
    bmp.close();
  }
  return { message: "OK", isError: false };
};
