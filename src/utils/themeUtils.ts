import {
  DbTheme,
  DragListElement,
  PageKey,
  StructTheme,
  Target,
  TargetGeneralKey,
  TargetKey,
  Zone,
  ZoneKey,
} from "~/utils/type";
import { CSSProperties } from "react";
import {
  PAGE_LABEL,
  TARGET_GEN_LABEL,
  TARGET_LABEL,
  ZONE_LABEL,
} from "~/constants/admin";
import { LAYOUT } from "~/constants";

export const colorNameToHex = (
  color: string,
  presetColors: Record<string, string>,
): string => {
  if (color.charAt(0) !== "#") {
    const matchedColor = presetColors[color];
    if (matchedColor) return matchedColor;
  }
  return color;
};

export const getLabel = (
  ...args:
    | [pageKey: PageKey, zoneKey: ZoneKey, targetKey: TargetKey]
    | [targetGenKey: TargetGeneralKey]
): string => {
  if (args.length === 1)
    return `${PAGE_LABEL["general"]} | ${TARGET_GEN_LABEL[args[0]]}`;
  else {
    const [pageKey, zoneKey, targetKey] = args;
    return `${PAGE_LABEL[pageKey]} | ${ZONE_LABEL[zoneKey as keyof Zone]} | ${TARGET_LABEL[targetKey as keyof Target]}`;
  }
};

export const sortList = (
  list: DragListElement[],
  sourceIndex: number,
  targetIndex: number,
) => {
  const temp = list[sourceIndex];
  list.splice(sourceIndex, 1);
  let newIndex: number = 0;

  if (sourceIndex < targetIndex) {
    list.splice(targetIndex - 1, 0, temp);
    newIndex = targetIndex - 1;
  } else if (sourceIndex > targetIndex) {
    list.splice(targetIndex, 0, temp);
    newIndex = targetIndex;
  }
  const map: Map<number, number> = new Map();
  list.forEach((item, index) => map.set(item.id, index));
  return { map, newIndex };
};

export const isModifiedTheme = (
  initial: DbTheme,
  current: DbTheme,
): boolean => {
  if (initial === current) return false;
  let res = false;
  for (const key in initial) {
    if (initial[key as keyof DbTheme] !== current[key as keyof DbTheme]) {
      res = true;
      break;
    }
  }
  return res;
};

export function getCssVars(theme: StructTheme, page: PageKey): CSSProperties {
  const current = theme[page];
  const gen = theme.general;

  return {
    "--line-color": gen.lineColor,
    "--title-color": gen.titleColor,
    "--lightbox": gen.lightbox,
    "--lightbox-text": gen.lightboxText,

    "--menu1-bg": current.menu1.background,
    "--menu1-text": current.menu1.text,
    "--menu1-link": current.menu1.link,
    "--menu1-link-hover": current.menu1.linkHover,

    "--menu2-bg": current.menu2.background,
    "--menu2-text": current.menu2.text,
    "--menu2-link": current.menu2.link,
    "--menu2-link-hover": current.menu2.linkHover,

    "--main-bg": current.main.background,
    "--main-text": current.main.text,
    "--main-link": current.main.link,
    "--main-link-hover": current.main.linkHover,

    "--footer-bg": current.footer.background,
    "--footer-text": current.footer.text,
    "--footer-link": current.footer.link,
    "--footer-link-hover": current.footer.linkHover,

    "--line-height": `${LAYOUT.LINE_HEIGHT}px`,
    "--nav-1-height": `${LAYOUT.NAV_1_HEIGHT}px`,
    "--nav-2-height": `${LAYOUT.NAV_2_HEIGHT}px`,
  } as CSSProperties;
}
