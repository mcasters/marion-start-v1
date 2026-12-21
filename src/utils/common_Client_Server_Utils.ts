import {
  Category,
  DbPresetColor,
  Page,
  PAGE_KEYS,
  StructTheme,
  Target,
  TARGET_GENERAL_KEYS,
  TARGET_KEYS,
  TargetGen,
  Theme,
  Zone,
  ZONE_KEYS,
} from "~/utils/type";
import { TYPE } from "~/db/schema";

export const getNoCategory = (
  workType: TYPE.PAINTING | TYPE.SCULPTURE | TYPE.DRAWING,
): Category => {
  return {
    id: 0,
    key: "no-category",
    value: "Sans catégorie",
    type: TYPE.CATEGORY,
    workType,
    title: "",
    text: "",
    imageFilename: "",
  };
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

export const getPresetColorRecord = (
  presetColors: DbPresetColor[],
): Record<string, string> => {
  const presetColorsMap: Record<string, string> = {};
  for (let i = 0; i < presetColors.length; i++) {
    presetColorsMap[presetColors[i].name] = presetColors[i].color;
  }
  return presetColorsMap;
};
