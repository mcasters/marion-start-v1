import { Layout } from "~/utils/type";

export const DEVICE = {
  SMALL: 768,
  MEDIUM: 1200,
};

export const IMAGE = {
  SM_PX: 384,
  MD_PX: 640,
  MAX_PX: 2000,
  MAX_SIZE_Mo_UPLOAD: 30,
  MIN_RATIO_LANDSCAPE: 1.03,
};

export const MIME_TYPES: Record<string, string> = {
  ".webp": "image/webp",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".png": "image/png",
};

export const IMAGE_SIZES = {
  [Layout.MONO]: {
    WIDTH: {
      small: 80,
      large: 40,
    },
    HEIGHT: {
      small: 45,
      large: 58,
    },
  },
  [Layout.DOUBLE]: {
    WIDTH: {
      small: 80,
      large: 32,
    },
    HEIGHT: {
      small: 45,
      large: 52,
    },
  },
  [Layout.SCULPTURE]: {
    WIDTH: {
      small: 80,
      large: 25,
    },
    HEIGHT: {
      small: 45,
      large: 40,
    },
  },
  [Layout.GALLERY]: {
    HEIGHT: {
      small: 20,
      large: 35,
    },
  },
};
