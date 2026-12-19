/* eslint-disable  @typescript-eslint/no-explicit-any */
/* eslint-disable  @typescript-eslint/no-empty-object-type */

import { JSX } from "react";
import {
  drawing,
  drawingCategory,
  LABEL,
  meta,
  painting,
  paintingCategory,
  post,
  postImage,
  presetColor,
  sculpture,
  sculptureCategory,
  sculptureImage,
  theme,
  TYPE,
} from "~/db/schema";
import type { SlideImage as YetSlide } from "yet-another-react-lightbox";
import { KEY_META } from "~/constants/admin";

type StringKeys<T> = {
  [k in keyof T]: T[k] extends string ? k : never;
}[keyof T];
export type OnlyString<T> = { [k in StringKeys<T>]: boolean };

export type PaintingDb = Omit<typeof painting.$inferSelect, "createdAt">;
export type DrawingDb = Omit<typeof drawing.$inferSelect, "createdAt">;
export type SculptureDb = Omit<typeof sculpture.$inferSelect, "createdAt">;
export type SculptureImageDb = Omit<typeof sculptureImage.$inferSelect, "id">;
export type PostDb = Omit<typeof post.$inferSelect, "createdAt">;
export type PostImageDb = Omit<typeof postImage.$inferSelect, "id">;
export type PaintingCategory = typeof paintingCategory.$inferSelect;
export type SculptureCategory = typeof sculptureCategory.$inferSelect;
export type DrawingCategory = typeof drawingCategory.$inferSelect;
export type Category = PaintingCategory | SculptureCategory | DrawingCategory;

export interface Item {
  type: TYPE.PAINTING | TYPE.SCULPTURE | TYPE.DRAWING | TYPE.POST;
  title: string;
  date: Date;
  images: Image[];
}

export type Work = Item & {
  id: number;
  technique: string;
  description: string;
  height: number;
  width: number;
  isToSell: boolean;
  price: number | null;
  sold: boolean;
  categoryId: number | null;
  isOut: boolean;
  outInformation: string;
  length: number;
};

export type Post = Item & {
  id: number;
  text: string;
};

export type DbTheme = typeof theme.$inferSelect;
export type DbPresetColor = typeof presetColor.$inferSelect;

export type Meta = typeof meta.$inferSelect;

export interface Admin {
  id: number;
  type: TYPE;
}

export type AdminCategory = Category & {
  filenames: string[];
  count: number;
};

export type Image = {
  filename: string;
  width: number;
  height: number;
  isMain: boolean;
};

export type Infos =
  | {
      title: string;
      year: number;
      work?: never;
    }
  | {
      title?: never;
      year?: never;
      work: Work;
    };

export type Slide = YetSlide & {
  infos?: Infos;
};

export interface User {
  id: number;
  email: string;
  isAdmin: boolean;
}

export type Session = {
  userId?: number;
  email?: string;
  isAdmin?: boolean;
};

export type Message = {
  id: number;
  date: Date;
  dateUpdated: Date | null;
  text: string;
  author: { email: string };
};

export enum Layout {
  MONO,
  DOUBLE,
  GALLERY,
  SCULPTURE,
}

export enum ItemDarkBackground {
  FALSE,
  TRUE,
}

export enum HomeLayout {
  PLAIN,
  NAV,
}

export type KeyMeta = (typeof KEY_META)[keyof typeof KEY_META];

export type Content = Record<LABEL, string>;

export type DragListElement = {
  id: number;
  element: JSX.Element;
  order: number;
};

export type Filter = {
  categoryFilter: number;
  yearFilter: number;
  isOutFilter: number;
};

/* THEME */
export const PAGE_KEYS = ["home", "work", "other"] as const;
export const ZONE_KEYS = ["menu1", "menu2", "main", "footer"] as const;
export const TARGET_KEYS = ["background", "text", "link", "linkHover"] as const;
export const TARGET_GENERAL_KEYS = [
  "lineColor",
  "titleColor",
  "lightbox",
  "lightboxText",
] as const;

export type PageKey = (typeof PAGE_KEYS)[number];
export type ZoneKey = (typeof ZONE_KEYS)[number];
export type TargetKey = (typeof TARGET_KEYS)[number];
export type TargetGeneralKey = (typeof TARGET_GENERAL_KEYS)[number];

export type Page = Record<PageKey, Zone>;
export type Zone = Record<ZoneKey, Target>;
export type Target = Record<TargetKey, string>;
export type TargetGen = Record<TargetGeneralKey, string>;

export type StructTheme = { general: TargetGen } & Page;

export type DbThemeKey =
  `general_${TargetGeneralKey}` | `${PageKey}_${ZoneKey}_${TargetKey}`;

export type Theme = Record<DbThemeKey, string>;
