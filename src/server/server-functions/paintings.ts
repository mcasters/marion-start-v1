import { notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { Image, PaintingCategory, PaintingDb, Work } from "~/utils/type";
import { painting, paintingCategory, TYPE } from "~/db/schema";
import { db } from "~/db";
import { getNoCategory } from "~/utils/common_Client_Server_Utils";
import {
  createAdminCategoryObjects,
  createCategoryData,
  createCommonData,
  createWorkObject,
} from "~/server/utils/itemServerUtils";
import { asc, eq } from "drizzle-orm";
import { deleteFile, resizeAndSaveImages } from "../utils/fileServerUtils";
import { authMiddleware } from "~/server/middleware/authMiddleware";
import { PublicError } from "~/server/server-functions/errors";
import {
  CACHE_KEYS,
  clearServerCache,
  TIME_CACHE,
  withServerCache,
} from "~/server/cache";

export const getPaintingCategoriesFn = createServerFn().handler(
  async (): Promise<{ categories: PaintingCategory[]; years: number[] }> => {
    const categories = await db.query.paintingCategory.findMany({
      where: { paintings: true },
      orderBy: { value: "asc" },
    });

    const paintingWithNoCategory = await db.query.painting.findFirst({
      where: { categoryId: { isNull: true } },
    });

    if (paintingWithNoCategory)
      categories.push(getNoCategory(TYPE.PAINTING) as PaintingCategory);

    const yearsData = await db
      .selectDistinct({
        date: painting.date,
      })
      .from(painting)
      .orderBy(asc(painting.date));

    const years: number[] = [];
    yearsData.forEach((item) => years.push(new Date(item.date).getFullYear()));

    return withServerCache(
      CACHE_KEYS.PAINTING.CATEGORIES,
      TIME_CACHE,
      async () => {
        return { categories, years: [...new Set(years)] };
      },
    );
  },
);

export const getPaintingByYearFn = createServerFn()
  .validator((d: string) => d)
  .handler(async ({ data }) => {
    const paintings = await db.query.painting.findMany({
      columns: {
        createdAt: false,
      },
      where: {
        date: {
          gte: new Date(`${data}-01-01`),
          lte: new Date(`${data}-12-31`),
        },
      },
      orderBy: { date: "desc" },
    });
    if (paintings.length === 0) throw notFound();

    const works = paintings.map((data) => createWorkObject(data));

    return withServerCache(
      CACHE_KEYS.PAINTING.BY_YEAR(data),
      TIME_CACHE,
      async () => {
        return { works, year: data };
      },
    );
  });

export const getPaintingsByCategoryFn = createServerFn()
  .validator((d: string) => d)
  .handler(async ({ data }) => {
    let category: PaintingCategory | undefined;
    let works: Work[] = [];
    let paintings: PaintingDb[] = [];

    if (data === "no-category") {
      category = getNoCategory(TYPE.PAINTING) as PaintingCategory;
      paintings = await db.query.painting.findMany({
        columns: {
          createdAt: false,
        },
        where: { categoryId: { isNull: true } },
        orderBy: { date: "desc" },
      });
    } else {
      category = await db.query.paintingCategory.findFirst({
        where: { key: data },
      });
      if (!category) throw notFound();

      paintings = await db.query.painting.findMany({
        columns: {
          createdAt: false,
        },
        where: { categoryId: category.id },
        orderBy: { date: "desc" },
      });
    }
    if (paintings.length === 0) throw notFound();

    works = paintings.map((d) => createWorkObject(d));

    return withServerCache(
      CACHE_KEYS.PAINTING.BY_CATEGORY(data),
      TIME_CACHE,
      async () => {
        return { works, category };
      },
    );
  });

/*
*
ADMIN
*
 */

export const getAdminPaintingCategoriesFn = createServerFn().handler(
  async () => {
    const paintings = await db.query.painting.findMany({
      columns: {
        createdAt: false,
      },
      orderBy: { date: "desc" },
    });
    const works = paintings.map((p) => {
      return { ...createWorkObject(p) } as Work;
    });

    const categories = await db.query.paintingCategory.findMany({
      orderBy: { value: "asc" },
    });
    return createAdminCategoryObjects(categories, works, TYPE.PAINTING);
  },
);

export const createPaintingFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: FormData) => {
    if (!(data instanceof FormData)) throw new Error("Expected FormData");
    return data;
  })
  .handler(async ({ data: formData }) => {
    const rawFormData = Object.fromEntries(formData);
    const title = String(rawFormData.title ?? "").trim();
    const fileToAdd = formData.get("filesToAdd") as File | null;
    let image: Image | null = null;

    try {
      if (await db.query.painting.findFirst({ where: { title } })) {
        return {
          message: `Erreur : le titre "${title}" existe déjà`,
          isError: true,
        };
      }

      if (!fileToAdd || (fileToAdd && fileToAdd.size === 0))
        return {
          message: `Erreur : aucune image à enregistrer`,
          isError: true,
        };

      image = await resizeAndSaveImages(fileToAdd, title, TYPE.PAINTING, false);

      const data = createCommonData(rawFormData, image);
      await db.insert(painting).values(data);

      clearServerCache(CACHE_KEYS.PAINTING.PREFIX);

      return { message: `Peinture ajoutée`, isError: false };
    } catch (err) {
      if (image) {
        await deleteFile(TYPE.PAINTING, image.filename);
      }
      console.error("[createPaintingFn]", err);

      return {
        message:
          err instanceof PublicError
            ? err.message
            : "Erreur serveur lors de la sauvegarde. Aucune modification appliquée.",
        isError: true,
      };
    }
  });

export const updatePaintingFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: FormData) => {
    if (!(data instanceof FormData)) throw new Error("Expected FormData");
    return data;
  })
  .handler(async ({ data: formData }) => {
    const rawFormData = Object.fromEntries(formData);
    const type = TYPE.PAINTING;
    const id = Number(rawFormData.id);
    const title = String(rawFormData.title ?? "").trim();
    const fileToAdd = formData.get("filesToAdd") as File | null;
    const oldCategoryId = Number(rawFormData.oldCategoryId) || null;
    let image: Image | null = null;

    try {
      const toUpdate = await db.query.painting.findFirst({ where: { id } });
      if (!toUpdate)
        return { message: `Erreur : peinture introuvable`, isError: true };

      if (toUpdate.title !== title) {
        const titleAlreadyExists = await db.query.painting.findFirst({
          where: { title },
        });
        if (titleAlreadyExists)
          return {
            message: `Erreur : le titre "${title}" existe déjà`,
            isError: true,
          };
      }

      if (fileToAdd && fileToAdd.size > 0)
        image = await resizeAndSaveImages(fileToAdd, title, type);

      const data = createCommonData(rawFormData, image);
      await db.update(painting).set(data).where(eq(painting.id, id));

      if (image) {
        await deleteFile(type, toUpdate.imageFilename);
        await db
          .update(paintingCategory)
          .set({ imageFilename: "" })
          .where(eq(paintingCategory.imageFilename, toUpdate.imageFilename));
      }

      if (oldCategoryId)
        await db
          .update(paintingCategory)
          .set({ imageFilename: "" })
          .where(eq(paintingCategory.imageFilename, toUpdate.imageFilename));

      clearServerCache(CACHE_KEYS.PAINTING.PREFIX);

      return { message: "Peinture modifiée", isError: false };
    } catch (err) {
      // Erreur d'analyse Webstorm, à garder !
      if (image) {
        await deleteFile(type, image.filename);
      }
      console.error("[updatePaintingFn]", err);

      return {
        message:
          err instanceof PublicError
            ? err.message
            : "Erreur serveur lors de la sauvegarde. Aucune modification appliquée.",
        isError: true,
      };
    }
  });

export const deletePaintingFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { id: number }) => data)
  .handler(async ({ data: { id } }) => {
    try {
      const toDelete = await db.query.painting.findFirst({
        where: { id },
      });

      if (!toDelete)
        return { message: `Erreur : peinture introuvable`, isError: true };

      await deleteFile(TYPE.PAINTING, toDelete.imageFilename);
      await db.delete(painting).where(eq(painting.id, id));
      await db
        .update(paintingCategory)
        .set({ imageFilename: "" })
        .where(eq(paintingCategory.imageFilename, toDelete.imageFilename));

      clearServerCache(CACHE_KEYS.PAINTING.PREFIX);

      return { message: `Peinture supprimée`, isError: false };
    } catch (e) {
      return { message: `Erreur à la suppression`, isError: true };
    }
  });

export const createPaintingCategoryFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: FormData) => {
    if (!(data instanceof FormData)) throw new Error("Expected FormData");
    return data;
  })
  .handler(async ({ data: formData }) => {
    const rawFormData = Object.fromEntries(formData);
    const value = String(rawFormData.value ?? "").trim();
    const data = createCategoryData(rawFormData);

    try {
      const alreadyExists = await db.query.paintingCategory.findFirst({
        where: { value },
      });
      if (alreadyExists)
        return {
          message: "Erreur : nom de catégorie déjà existant",
          isError: true,
        };

      await db.insert(paintingCategory).values(data);

      clearServerCache(CACHE_KEYS.PAINTING.PREFIX);

      return { message: "Catégorie ajoutée", isError: false };
    } catch (e) {
      return { message: "Erreur à la création", isError: true };
    }
  });

export const updatePaintingCategoryFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: FormData) => {
    if (!(data instanceof FormData)) throw new Error("Expected FormData");
    return data;
  })
  .handler(async ({ data: formData }) => {
    const rawFormData = Object.fromEntries(formData);
    const id = Number(rawFormData.id);
    const value = String(rawFormData.value ?? "").trim();
    const data = createCategoryData(rawFormData);

    try {
      const toUpdate = await db.query.paintingCategory.findFirst({
        where: { id },
      });

      if (!toUpdate) {
        return {
          message: "Erreur : catégorie à modifier inexistante",
          isError: true,
        };
      }

      const valueAlreadyExist = await db.query.paintingCategory.findFirst({
        where: { NOT: { id }, value },
      });
      if (valueAlreadyExist) {
        return {
          message: "Erreur : nom de la catégorie déjà existant",
          isError: true,
        };
      }

      await db
        .update(paintingCategory)
        .set(data)
        .where(eq(paintingCategory.id, id));

      clearServerCache(CACHE_KEYS.PAINTING.PREFIX);

      return { message: "Catégorie modifiée", isError: false };
    } catch (e) {
      return { message: "Erreur à la modification", isError: true };
    }
  });

export const deletePaintingCategoryFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { id: number }) => data)
  .handler(async ({ data: { id } }) => {
    try {
      const toDelete = await db.query.paintingCategory.findFirst({
        where: { id },
      });

      if (!toDelete) {
        return { message: "Erreur : catégorie inexistante", isError: true };
      }

      await db.delete(paintingCategory).where(eq(paintingCategory.id, id));

      clearServerCache(CACHE_KEYS.PAINTING.PREFIX);

      return { message: "Catégorie supprimée", isError: false };
    } catch (e) {
      return { message: `Erreur à la suppression : ${e}`, isError: true };
    }
  });
