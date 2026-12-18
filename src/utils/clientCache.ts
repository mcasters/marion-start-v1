import { getMetasFn } from "~/server/server-functions/meta";
import { getCurrentSessionFn } from "~/server/server-functions/auth";
import { getStructActiveThemeFn } from "~/server/server-functions/theme";
import { ContextData } from "~/router";

let contextCache: ContextData | null = null;

export async function getContextCache() {
  if (typeof window === "undefined") {
    const [metas, session, structTheme] = await Promise.all([
      getMetasFn(),
      getCurrentSessionFn(),
      getStructActiveThemeFn(),
    ]);
    return { metas, session, structTheme };
  }

  if (!contextCache) {
    const [metas, session, structTheme] = await Promise.all([
      getMetasFn(),
      getCurrentSessionFn(),
      getStructActiveThemeFn(),
    ]);
    contextCache = { metas, session, structTheme };
  }

  return contextCache;
}

export function hydrateContextCache(data: ContextData) {
  contextCache = data;
}

export function clearContextCache() {
  contextCache = null;
}
