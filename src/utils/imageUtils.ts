import {
  GalleryData,
  GalleryImage,
  Image,
  Infos,
  Slide,
  Work,
} from "~/lib/type";
import { FILE_TYPES, IMAGE } from "~/constants/image";
import { MESSAGE } from "~/constants/admin";
import Resizer from "~/utils/resizer";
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
  folder: string,
  image: Image,
  alt: string,
  infos: Infos,
): Slide => {
  const ratio = image.width / image.height;
  return {
    src: `/images/${folder}/${image.filename}`,
    srcSet: [
      {
        src: `/images/${folder}/sm/${image.filename}`,
        width: IMAGE.SM_PX,
        height: Math.round(IMAGE.SM_PX / ratio),
      },
      {
        src: `/images/${folder}/md/${image.filename}`,
        width: IMAGE.MD_PX,
        height: Math.round(IMAGE.MD_PX / ratio),
      },
      {
        src: `/images/${folder}/${image.filename}`,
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
  if (!FILE_TYPES.includes(file.type))
    return { message: MESSAGE.error_imageType, isError: true };

  const weight = increaseWeight(file.size);
  if (weight > 30000000) {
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

export const resizer = (
  file: File,
  quality: number,
  maxDim: number,
): Promise<File> =>
  new Promise((resolve) => {
    Resizer.imageFileResizer(
      file,
      maxDim,
      maxDim,
      "jpeg",
      quality,
      (file: File) => {
        resolve(file);
      },
      "file",
    );
  });

export async function resizeFile({
  file,
  maxDim,
  maxSize = 150000,
  quality = 100,
}: {
  file: File;
  maxDim: number;
  maxSize?: number;
  quality?: number;
}): Promise<File> {
  const resizedFile = await resizer(file, quality, maxDim);
  return resizedFile.size > maxSize && quality >= 10
    ? resizeFile({ file, maxDim, maxSize, quality: quality - 8 })
    : resizedFile;
}
