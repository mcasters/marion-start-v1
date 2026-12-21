import { DbTheme, OnlyString, StructTheme } from "~/utils/type";
import { getStructuredTheme } from "~/utils/clientServerUtils";
import { BASE_PRESET_COLOR, BASE_THEME } from "~/constants/specific";

export const transformValueToKey = (value: string): string =>
  value
    .toLowerCase()
    .split(" ")
    .join("_")
    .replace(/[`~!@#$%^&*()'”‘|+\-=?;:",.<>{}\[\]\\\/]/gi, "")
    .replace(/à/gi, "a")
    .replace(/é/gi, "e")
    .replace(/è/gi, "e")
    .replace(/ê/gi, "e")
    .replace(/ù/gi, "u")
    .replace(/ç/gi, "c")
    .replace(/î/gi, "i")
    .replace(/ë/gi, "e");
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
export const getHexaStructTheme = (
  theme: DbTheme,
  presetColors: Record<string, string>,
): StructTheme => getStructuredTheme(themeToHexa(theme, presetColors));