import { createServerFn } from "@tanstack/react-start";
import { DbPresetColor, DbTheme, OnlyString, StructTheme } from "~/utils/type";
import { db } from "~/db";
import { eq } from "drizzle-orm";
import { THEME } from "~/constants/admin";
import { presetColor, theme } from "~/db/schema";
import { authMiddleware } from "~/server/middleware/authMiddleware";
import {
  CACHE_KEYS,
  clearServerCache,
  TIME_CACHE,
  withServerCache,
} from "~/server/cache";
import { clearContextCache } from "~/utils/clientCache";
import { getPresetColorRecord } from "~/utils/common_Client_Server_Utils";
import {
  getBasePresetColorData,
  getBaseThemeData,
  getHexaStructTheme,
} from "~/server/utils/indexServerUtils";

const getActiveTheme = async (): Promise<DbTheme> => {
  let activeTheme = await db.query.theme.findFirst({
    where: { isActive: true },
  });

  if (!activeTheme) {
    activeTheme = await db.query.theme.findFirst({
      where: { name: THEME.BASE_THEME_NAME },
    });

    if (activeTheme) {
      await db
        .update(theme)
        .set({ isActive: true })
        .where(eq(theme.id, activeTheme.id));
    } else {
      const newId = await db
        .insert(theme)
        .values({ ...getBaseThemeData() })
        .$returningId();

      activeTheme = await db.query.theme.findFirst({
        where: { id: newId[0].id },
      });
    }
  }
  return activeTheme!;
};

export const getActiveThemeFn = createServerFn().handler(
  async (): Promise<DbTheme> => {
    const activeTheme = await getActiveTheme();
    return withServerCache(CACHE_KEYS.THEME.ACTIVE, TIME_CACHE, async () => {
      return activeTheme!;
    });
  },
);

const getPresetColors = async (): Promise<DbPresetColor[]> => {
  const presetColors = await db.query.presetColor.findMany();

  if (presetColors.length === 0) {
    const newId = await db
      .insert(presetColor)
      .values({ ...getBasePresetColorData() })
      .$returningId();
    const defaultPresetColor = await db.query.presetColor.findFirst({
      where: { id: newId[0].id },
    });
    presetColors.push(defaultPresetColor!);
  }
  return presetColors;
};

export const getStructActiveThemeFn = createServerFn().handler(
  async (): Promise<StructTheme> => {
    return withServerCache(
      CACHE_KEYS.THEME.STRUCTURED,
      TIME_CACHE,
      async () => {
        const presetColors = await getPresetColors();
        const activeTheme = await getActiveTheme();
        return getHexaStructTheme(
          activeTheme,
          getPresetColorRecord(presetColors),
        );
      },
    );
  },
);

/*
ADMIN
 */

export const getPresetColorsFn = createServerFn()
  .middleware([authMiddleware])
  .handler(async (): Promise<DbPresetColor[]> => {
    return await getPresetColors();
  });

export const getThemes = createServerFn().handler(
  async (): Promise<DbTheme[]> => await db.query.theme.findMany(),
);

export const activateThemeFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { id: number }) => data)
  .handler(async ({ data }) => {
    try {
      await db.update(theme).set({ isActive: false });
      await db
        .update(theme)
        .set({ isActive: true })
        .where(eq(theme.id, data.id));

      clearServerCache(CACHE_KEYS.THEME.PREFIX);
      clearContextCache();

      return { message: `Thème activé`, isError: false };
    } catch (e) {
      return { message: "Erreur à l'activation'", isError: true };
    }
  });

export const createThemeFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: DbTheme) => data)
  .handler(async ({ data }) => {
    try {
      const existant = await db.query.theme.findFirst({
        where: { name: data.name },
      });

      if (existant)
        return {
          message: "Nom du thème déjà existant",
          isError: true,
          theme: undefined,
        };
      const { id, ...rest } = data;
      const newId = await db.insert(theme).values(rest).$returningId();
      const savedTheme = await db.query.theme.findFirst({
        where: { id: newId[0].id },
      });

      clearServerCache(CACHE_KEYS.THEME.PREFIX);
      clearContextCache();

      return { message: "Thème ajouté", isError: false, theme: savedTheme };
    } catch (e) {
      return {
        message: `Erreur à l'enregistrement : ${e}`,
        isError: true,
        theme: undefined,
      };
    }
  });

export const updateThemeFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: DbTheme) => data)
  .handler(async ({ data }) => {
    try {
      await db.update(theme).set(data).where(eq(theme.id, data.id));

      clearServerCache(CACHE_KEYS.THEME.PREFIX);
      clearContextCache();

      return { message: `Theme "${data.name}" modifié`, isError: false };
    } catch (e) {
      return { message: "Erreur à l'enregistrement", isError: true };
    }
  });

export const deleteThemeFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { id: number }) => data)
  .handler(async ({ data }) => {
    try {
      const themeToDelete = await db.query.theme.findFirst({
        where: { id: data.id },
      });

      if (themeToDelete) {
        if (themeToDelete.name === THEME.BASE_THEME_NAME) {
          return {
            message: "le thème par défaut ne peut pas être supprimé",
            isError: true,
            updatedThemes: null,
          };
        }
        if (themeToDelete.isActive)
          await db
            .update(theme)
            .set({ isActive: true })
            .where(eq(theme.name, THEME.BASE_THEME_NAME));

        await db.delete(theme).where(eq(theme.id, data.id));
      }
      const updatedThemes = await db.query.theme.findMany();

      clearServerCache(CACHE_KEYS.THEME.PREFIX);
      clearContextCache();

      return { message: "Thème supprimé", isError: false, updatedThemes };
    } catch (e) {
      return {
        message: "Erreur à la suppression",
        isError: true,
        updatedThemes: null,
      };
    }
  });

export const createPresetColorFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (data: { name: string; color: string; displayOrder: number }) => data,
  )
  .handler(async ({ data }) => {
    const { name, color, displayOrder } = data;
    try {
      const alreadyExist = await db.query.presetColor.findFirst({
        where: { name },
      });

      if (alreadyExist)
        return {
          message: "Nom de la couleur déjà utilisé",
          isError: true,
        };

      await db.insert(presetColor).values({
        name,
        color,
        displayOrder,
      });

      const themes: DbTheme[] = await db.query.theme.findMany();

      for await (const t of themes) {
        const updatedTheme = t;
        let isModified = false;
        for await (const [key, value] of Object.entries(t)) {
          if (value === color && key !== "name" && key !== "isActive") {
            isModified = true;
            updatedTheme[key as keyof OnlyString<DbTheme>] = name;
          }
        }

        if (isModified) {
          await db
            .update(theme)
            .set(updatedTheme)
            .where(eq(theme.id, updatedTheme.id));
        }
      }

      clearServerCache(CACHE_KEYS.THEME.PREFIX);
      clearContextCache();

      return {
        message: "Couleur perso ajoutée",
        isError: false,
      };
    } catch (e) {
      return {
        message: `Erreur à la création de la couleur perso`,
        isError: true,
      };
    }
  });

export const updatePresetColorFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: DbPresetColor) => data)
  .handler(async ({ data }) => {
    try {
      await db
        .update(presetColor)
        .set({
          color: data.color,
        })
        .where(eq(presetColor.id, data.id));

      clearServerCache(CACHE_KEYS.THEME.PREFIX);
      clearContextCache();

      return { message: "Couleur perso modifiée", isError: false };
    } catch (e) {
      return {
        message: "Erreur à la modification de la couleur perso",
        isError: true,
      };
    }
  });

export const updatePresetColorsOrderFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: Map<number, number>) => data)
  .handler(async ({ data }) => {
    try {
      const presetColors = await db.query.presetColor.findMany();
      for await (const p of presetColors) {
        await db
          .update(presetColor)
          .set({
            displayOrder: data.get(p.id),
          })
          .where(eq(presetColor.id, p.id));
      }

      clearServerCache(CACHE_KEYS.THEME.PREFIX);
      clearContextCache();

      return {
        message: "Ré-ordonnancement enregistré",
        isError: false,
      };
    } catch (e) {
      return {
        message: `Erreur à l'ordonnancement de la couleur perso : ${e}`,
        isError: true,
      };
    }
  });

export const deletePresetColorFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { id: number }) => data)
  .handler(async ({ data }) => {
    try {
      const toDelete = await db.query.presetColor.findFirst({
        where: { id: data.id },
      });

      if (!toDelete)
        return {
          message: "Erreur à la suppression",
          isError: true,
        };
      else {
        const themes: DbTheme[] = await db.query.theme.findMany();

        for await (const t of themes) {
          let isModified = false;
          for await (const [key, value] of Object.entries(t)) {
            if (
              value === toDelete.name &&
              key !== "name" &&
              key !== "isActive"
            ) {
              isModified = true;
              t[key as keyof OnlyString<DbTheme>] = toDelete.color;
            }
          }

          if (isModified) {
            await db.update(theme).set(t).where(eq(theme.id, t.id));
          }
        }

        await db.delete(presetColor).where(eq(presetColor.id, data.id));

        const presetColors = await db.query.presetColor.findMany();
        for await (const p of presetColors) {
          if (p.displayOrder > toDelete.displayOrder)
            await db
              .update(presetColor)
              .set({ displayOrder: p.displayOrder - 1 })
              .where(eq(presetColor.id, p.id));
        }

        clearServerCache(CACHE_KEYS.THEME.PREFIX);
        clearContextCache();

        return {
          message: "Couleur perso supprimée",
          isError: false,
        };
      }
    } catch (e) {
      return {
        message: "Erreur à la suppression",
        isError: true,
      };
    }
  });
