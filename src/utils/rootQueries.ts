import { queryOptions } from "@tanstack/react-query";
import { getMetasFn } from "~/server/server-functions/meta";
import { getCurrentSessionFn } from "~/server/server-functions/auth";
import {
  getActiveThemeFn,
  getPresetColorsRecordFn,
} from "~/server/server-functions/theme";
import { getHexaStructTheme } from "~/utils/themeUtils";

export const metasQueryOptions = queryOptions({
  queryKey: ["metas"],
  queryFn: () => getMetasFn(),
  staleTime: Infinity,
});

export const sessionQueryOptions = queryOptions({
  queryKey: ["session"],
  queryFn: () => getCurrentSessionFn(),
  staleTime: Infinity,
});

export const themeQueryOptions = queryOptions({
  queryKey: ["structTheme"],
  queryFn: async () => {
    const [theme, presetColors] = await Promise.all([
      getActiveThemeFn(),
      getPresetColorsRecordFn(),
    ]);
    return getHexaStructTheme(theme, presetColors);
  },
  staleTime: Infinity,
});
