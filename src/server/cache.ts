const serverCache = new Map<string, { data: unknown; expiresAt: number }>();

export const CACHE_KEYS = {
  CONTENT: {
    PREFIX: "content:",
    HOME_TEXT: "content:homeText",
    HOME_IMAGE: "content:homeImage",
    PRESENTATION: "content:presentation",
    CONTACT: "content:contact",
  },
  PAINTING: {
    PREFIX: "painting:",
    CATEGORIES: "painting:categories",
    BY_CATEGORY: (cat: string) => `painting:category:${cat}`,
    BY_YEAR: (year: string) => `painting:year:${year}`,
  },
  SCULPTURE: {
    PREFIX: "sculpture:",
    CATEGORIES: "sculpture:categories",
    BY_CATEGORY: (cat: string) => `sculpture:category:${cat}`,
    BY_YEAR: (year: string) => `sculpture:year:${year}`,
  },
  DRAWING: {
    PREFIX: "drawing:",
    CATEGORIES: "drawing:categories",
    BY_CATEGORY: (cat: string) => `drawing:category:${cat}`,
    BY_YEAR: (year: string) => `drawing:year:${year}`,
  },
  METAS: {
    PREFIX: "metas:",
  },
  POST: {
    PREFIX: "post:",
  },
  THEME: {
    PREFIX: "theme:",
    ACTIVE: "theme:active",
    PRESET_COLOR: "theme:presetColor",
    STRUCTURED: "theme:structured",
  },
} as const;

export const TIME_CACHE = 60 * 60 * 24;

export async function withServerCache<T>(
  key: string,
  ttlSeconds: number,
  fetcher: () => Promise<T>,
): Promise<T> {
  const cached = serverCache.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data as T;
  }

  const data = await fetcher();
  serverCache.set(key, {
    data,
    expiresAt: Date.now() + ttlSeconds * 1000,
  });
  return data;
}

export function clearServerCache(prefix?: string) {
  if (!prefix) {
    serverCache.clear();
    return;
  }
  for (const key of serverCache.keys()) {
    if (key.startsWith(prefix)) serverCache.delete(key);
  }
}
