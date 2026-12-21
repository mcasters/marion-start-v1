import { notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { DrawingCategory, Image, Work } from "~/utils/type";
import { drawing, drawingCategory, TYPE } from "~/db/schema";
import { db } from "~/db";
import { getNoCategory } from "~/utils/common_Client_Server_Utils";
import {
  createAdminCategoryObjects,
  createCategoryData,
  createCommonData,
  createWorkObject,
} from "~/server/utils/itemServerUtils";
import { asc, eq } from "drizzle-orm";
import {
  deleteFile,
  resizeAndSaveImages,
} from "~/server/utils/fileServerUtils";
import { authMiddleware } from "~/server/middleware/authMiddleware";
import { PublicError } from "~/server/server-functions/errors";
import {
  CACHE_KEYS,
  clearServerCache,
  TIME_CACHE,
  withServerCache,
} from "~/server/cache";

export const getDrawingCategoriesFn = createServerFn().handler(
  async (): Promise<{ categories: DrawingCategory[]; years: number[] }> => {
    const categories = await db.query.drawingCategory.findMany({
      where: { drawings: true },
      orderBy: { value: "asc" },
    });

    const drawingWithNoCategory = await db.query.drawing.findFirst({
      where: { categoryId: { isNull: true } },
    });

    if (drawingWithNoCategory)
      categories.push(getNoCategory(TYPE.DRAWING) as DrawingCategory);

    const yearsData = await db
      .selectDistinct({
        date: drawing.date,
      })
      .from(drawing)
      .orderBy(asc(drawing.date));

    const years: number[] = [];
    yearsData.forEach((item) => years.push(new Date(item.date).getFullYear()));

    return withServerCache(
      CACHE_KEYS.DRAWING.CATEGORIES,
      TIME_CACHE,
      async () => {
        return { categories, years: [...new Set(years)] };
      },
    );
  },
);

export const getDrawingByYearFn = createServerFn()
  .validator((d: string) => d)
  .handler(async ({ data }) => {
    const drawings = await db.query.drawing.findMany({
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
    if (drawings.length === 0) throw notFound();

    const works = drawings.map((data) => createWorkObject(data));

    return withServerCache(
      CACHE_KEYS.DRAWING.BY_YEAR(data),
      TIME_CACHE,
      async () => {
        return { works, year: data };
      },
    );
  });

export const getDrawingsByCategoryFn = createServerFn()
  .validator((d: string) => d)
  .handler(async ({ data }) => {
    let category: DrawingCategory | undefined;
    let works: Work[] = [];
    let drawings = [];

    if (data === "no-category") {
      category = getNoCategory(TYPE.DRAWING) as DrawingCategory;
      drawings = await db.query.drawing.findMany({
        columns: {
          createdAt: false,
        },
        where: { categoryId: { isNull: true } },
        orderBy: { date: "desc" },
      });
    } else {
      category = await db.query.drawingCategory.findFirst({
        where: { key: data },
      });
      if (!category) throw notFound();

      drawings = await db.query.drawing.findMany({
        columns: {
          createdAt: false,
        },
        where: { categoryId: category.id },
        orderBy: { date: "desc" },
      });
    }
    if (drawings.length === 0) throw notFound();

    works = drawings.map((d) => createWorkObject(d));

    return withServerCache(
      CACHE_KEYS.DRAWING.BY_CATEGORY(data),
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

export const getAdminDrawingCategoriesFn = createServerFn().handler(
  async () => {
    const drawings = await db.query.drawing.findMany({
      columns: {
        createdAt: false,
      },
      orderBy: { date: "desc" },
    });
    const works = drawings.map((p) => {
      return { ...createWorkObject(p) } as Work;
    });

    const categories = await db.query.drawingCategory.findMany({
      orderBy: { value: "asc" },
    });
    return createAdminCategoryObjects(categories, works, TYPE.DRAWING);
  },
);

export const createDrawingFn = createServerFn({ method: "POST" })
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
      if (await db.query.drawing.findFirst({ where: { title } })) {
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

      image = await resizeAndSaveImages(fileToAdd, title, TYPE.DRAWING, false);

      const data = createCommonData(rawFormData, image);
      await db.insert(drawing).values(data);

      clearServerCache(CACHE_KEYS.DRAWING.PREFIX);

      return { message: `Dessin ajouté`, isError: false };
    } catch (err) {
      if (image) {
        await deleteFile(TYPE.DRAWING, image.filename);
      }
      console.error("[createDrawingFn]", err);

      return {
        message:
          err instanceof PublicError
            ? err.message
            : "Erreur serveur lors de la sauvegarde. Aucune modification appliquée.",
        isError: true,
      };
    }
  });

export const updateDrawingFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: FormData) => {
    if (!(data instanceof FormData)) throw new Error("Expected FormData");
    return data;
  })
  .handler(async ({ data: formData }) => {
    const rawFormData = Object.fromEntries(formData);
    const type = TYPE.DRAWING;
    const id = Number(rawFormData.id);
    const title = String(rawFormData.title ?? "").trim();
    const fileToAdd = formData.get("filesToAdd") as File | null;
    const oldCategoryId = Number(rawFormData.oldCategoryId) || null;
    let image: Image | null = null;

    try {
      const toUpdate = await db.query.drawing.findFirst({ where: { id } });
      if (!toUpdate)
        return {
          message: `Erreur : dessin introuvable`,
          isError: true,
        };

      if (toUpdate.title !== title) {
        const titleAlreadyExists = await db.query.drawing.findFirst({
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
      await db.update(drawing).set(data).where(eq(drawing.id, id));

      if (image) {
        await deleteFile(type, toUpdate.imageFilename);

        await db
          .update(drawingCategory)
          .set({ imageFilename: "" })
          .where(eq(drawingCategory.imageFilename, toUpdate.imageFilename));
      }

      if (oldCategoryId)
        await db
          .update(drawingCategory)
          .set({ imageFilename: "" })
          .where(eq(drawingCategory.imageFilename, toUpdate.imageFilename));

      clearServerCache(CACHE_KEYS.DRAWING.PREFIX);

      return { message: "Dessin modifié", isError: false };
    } catch (err) {
      // Erreur d'analyse Webstorm, à garder !
      if (image) {
        await deleteFile(type, image.filename);
      }
      console.error("[updateDrawingFn]", err);

      return {
        message:
          err instanceof PublicError
            ? err.message
            : "Erreur serveur lors de la sauvegarde. Aucune modification appliquée.",
        isError: true,
      };
    }
  });

export const deleteDrawingFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { id: number }) => data)
  .handler(async ({ data: { id } }) => {
    try {
      const toDelete = await db.query.drawing.findFirst({
        where: { id },
      });

      if (!toDelete)
        return { message: `Erreur : dessin introuvable`, isError: true };

      await deleteFile(TYPE.DRAWING, toDelete.imageFilename);
      await db.delete(drawing).where(eq(drawing.id, id));
      await db
        .update(drawingCategory)
        .set({ imageFilename: "" })
        .where(eq(drawingCategory.imageFilename, toDelete.imageFilename));

      clearServerCache(CACHE_KEYS.DRAWING.PREFIX);

      return { message: `Dessin supprimé`, isError: false };
    } catch (e) {
      return { message: `Erreur à la suppression`, isError: true };
    }
  });

export const createDrawingCategoryFn = createServerFn({ method: "POST" })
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
      const alreadyExists = await db.query.drawingCategory.findFirst({
        where: { value },
      });
      if (alreadyExists)
        return {
          message: "Erreur : nom de catégorie déjà existant",
          isError: true,
        };

      await db.insert(drawingCategory).values(data);

      clearServerCache(CACHE_KEYS.DRAWING.PREFIX);

      return { message: "Catégorie ajoutée", isError: false };
    } catch (e) {
      return { message: "Erreur à la création", isError: true };
    }
  });

export const updateDrawingCategoryFn = createServerFn({ method: "POST" })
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
      const catToUpdate = await db.query.drawingCategory.findFirst({
        where: { id },
      });

      if (!catToUpdate) {
        return {
          message: "Erreur : catégorie à modifier inexistante",
          isError: true,
        };
      }

      const valueAlreadyExist = await db.query.drawingCategory.findFirst({
        where: { NOT: { id }, value },
      });
      if (valueAlreadyExist) {
        return {
          message: "Erreur : nom de la catégorie déjà existant",
          isError: true,
        };
      }

      await db
        .update(drawingCategory)
        .set(data)
        .where(eq(drawingCategory.id, id));

      clearServerCache(CACHE_KEYS.DRAWING.PREFIX);

      return { message: "Catégorie modifiée", isError: false };
    } catch (e) {
      return { message: "Erreur à la modification", isError: true };
    }
  });

export const deleteDrawingCategoryFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { id: number }) => data)
  .handler(async ({ data: { id } }) => {
    try {
      const catToDelete = await db.query.drawingCategory.findFirst({
        where: { id },
      });

      if (!catToDelete) {
        return { message: "Erreur : catégorie inexistante", isError: true };
      }

      await db.delete(drawingCategory).where(eq(drawingCategory.id, id));

      clearServerCache(CACHE_KEYS.DRAWING.PREFIX);

      return { message: "Catégorie supprimé", isError: false };
    } catch (e) {
      return { message: `Erreur à la suppression : ${e}`, isError: true };
    }
  });
