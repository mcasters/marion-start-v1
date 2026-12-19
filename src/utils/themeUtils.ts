import {
  DbPresetColor,
  DbTheme,
  DragListElement,
  OnlyString,
  Page,
  PAGE_KEYS,
  PageKey,
  StructTheme,
  Target,
  TARGET_GENERAL_KEYS,
  TARGET_KEYS,
  TargetGen,
  TargetGeneralKey,
  TargetKey,
  Theme,
  Zone,
  ZONE_KEYS,
  ZoneKey,
} from "~/utils/type";

import { BASE_PRESET_COLOR, BASE_THEME } from "~/constants/specific";
import { CSSProperties } from "react";
import {
  PAGE_LABEL,
  TARGET_GEN_LABEL,
  TARGET_LABEL,
  ZONE_LABEL,
} from "~/constants/admin";

export const getBaseThemeData = () => {
  return BASE_THEME;
};
export const getBasePresetColorData = () => {
  return BASE_PRESET_COLOR;
};

const themeToHexa = (
  theme: DbTheme,
  presetColors: Record<string, string>,
): DbTheme => {
  for (const key in theme) {
    const value = theme[key as keyof DbTheme];
    if (typeof value === "string" && value.charCodeAt(0) !== 35) {
      const matched = presetColors[value];
      if (matched) theme[key as keyof OnlyString<DbTheme>] = matched;
    }
  }
  return theme;
};

const FALLBACK_COLOR = "#000000";

export function getStructuredTheme(theme: Partial<Theme>): StructTheme {
  const general = {} as TargetGen;
  for (const key of TARGET_GENERAL_KEYS) {
    general[key] = theme[`general_${key}`] ?? FALLBACK_COLOR;
  }

  const pageObj = {} as Page;
  for (const pageKey of PAGE_KEYS) {
    const zoneObj = {} as Zone;
    for (const zoneKey of ZONE_KEYS) {
      const targetObj = {} as Target;
      for (const targetKey of TARGET_KEYS) {
        targetObj[targetKey] =
          theme[`${pageKey}_${zoneKey}_${targetKey}`] ?? FALLBACK_COLOR;
      }
      zoneObj[zoneKey] = targetObj;
    }
    pageObj[pageKey] = zoneObj;
  }

  return { general, ...pageObj };
}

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

export function hexToRgb(
  hex: string,
  transform: number = 0,
): { r: number; g: number; b: number } | undefined {
  const array = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!array) return;
  const r = parseInt(array[1], 16) + transform;
  const g = parseInt(array[2], 16) + transform;
  const b = parseInt(array[3], 16) + transform;
  return { r: r <= 0 ? 0 : r, g: g <= 0 ? 0 : g, b: b <= 0 ? 0 : b };
} // hexToRgb("#0033ff").g; // "51";

function componentToHex(c: number): string {
  const hex = c.toString(16);
  return hex.length === 1 ? "0" + hex : hex;
}

function rgbToHex(r: number, g: number, b: number): string {
  return "#" + componentToHex(r) + componentToHex(g) + componentToHex(b);
} // rgbToHex(0, 51, 255); // #0033ff

export function getDarkerColor(
  colorHex: string,
  transform: number,
): string | undefined {
  const rgb = hexToRgb(colorHex, transform);
  return rgb ? rgbToHex(rgb.r, rgb.g, rgb.b) : undefined;
}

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

export const getHexaStructTheme = (
  theme: DbTheme,
  presetColors: Record<string, string>,
): StructTheme => getStructuredTheme(themeToHexa(theme, presetColors));

export const getPresetColorRecord = (
  presetColors: DbPresetColor[],
): Record<string, string> => {
  const presetColorsMap: Record<string, string> = {};
  for (let i = 0; i < presetColors.length; i++) {
    presetColorsMap[presetColors[i].name] = presetColors[i].color;
  }
  return presetColorsMap;
};

export function getThemeCssVars(
  theme: StructTheme,
  page: PageKey,
): CSSProperties {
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
  } as CSSProperties;
}
