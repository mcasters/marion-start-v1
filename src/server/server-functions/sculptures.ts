import { db } from "~/db";
import {
  sculpture,
  sculptureCategory,
  sculptureImage,
  TYPE,
} from "~/db/schema";
import { Image, SculptureCategory } from "~/utils/type";
import { getNoCategory } from "~/utils/common_Client_Server_Utils";
import { asc, eq, inArray } from "drizzle-orm";
import {
  createAdminCategoryObjects,
  createCategoryData,
  createSculptureData,
  createSculptureWorkObject,
} from "~/server/utils/itemServerUtils";
import { notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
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

export const getSculptureCategoriesFn = createServerFn().handler(
  async (): Promise<{
    categories: SculptureCategory[];
    years: number[];
  }> => {
    const categories = await db.query.sculptureCategory.findMany({
      where: { sculptures: true },
      orderBy: { value: "asc" },
    });

    const sculptureWithNoCategory = await db.query.sculpture.findFirst({
      where: { categoryId: { isNull: true } },
    });

    if (sculptureWithNoCategory)
      categories.push(getNoCategory(TYPE.SCULPTURE) as SculptureCategory);

    const dbData = await db
      .selectDistinct({
        date: sculpture.date,
      })
      .from(sculpture)
      .orderBy(asc(sculpture.date));

    const years: number[] = [];
    dbData.forEach((item) => years.push(new Date(item.date).getFullYear()));

    return withServerCache(
      CACHE_KEYS.SCULPTURE.CATEGORIES,
      TIME_CACHE,
      async () => {
        return { categories, years: [...new Set(years)] };
      },
    );
  },
);

export const getSculptureByYearFn = createServerFn()
  .validator((d: string) => d)
  .handler(async ({ data }) => {
    const sculptures = await db.query.sculpture.findMany({
      columns: { createdAt: false },
      where: {
        date: {
          AND: [
            { gte: new Date(`${data}-01-01`) },
            { lte: new Date(`${data}-12-31`) },
          ],
        },
      },
      orderBy: { date: "desc" },
    });

    if (sculptures.length === 0) throw notFound();

    const ids = sculptures.map((s) => s.id);
    const images = await db.query.sculptureImage.findMany({
      where: {
        sculptureId: { OR: ids },
      },
    });

    const works = createSculptureWorkObject(sculptures, images);

    return withServerCache(
      CACHE_KEYS.SCULPTURE.BY_YEAR(data),
      TIME_CACHE,
      async () => {
        return { works, year: data };
      },
    );
  });

export const getSculptureByCategoryFn = createServerFn()
  .validator((d: string) => d)
  .handler(async ({ data }) => {
    let category: SculptureCategory | undefined;
    let sculptures, images;

    if (data === "no-category") {
      category = getNoCategory(TYPE.SCULPTURE) as SculptureCategory;

      sculptures = await db.query.sculpture.findMany({
        columns: { createdAt: false },
        where: { categoryId: { isNull: true } },
        orderBy: { date: "desc" },
      });

      if (sculptures.length === 0) throw notFound();

      const ids = sculptures.map((s) => s.id);
      images = await db.query.sculptureImage.findMany({
        where: {
          sculptureId: { OR: ids },
        },
      });
    } else {
      category = await db.query.sculptureCategory.findFirst({
        where: { key: data },
      });
      if (!category) throw notFound();

      sculptures = await db.query.sculpture.findMany({
        columns: { createdAt: false },
        where: { categoryId: category.id },
        orderBy: { date: "desc" },
      });

      if (sculptures.length === 0) throw notFound();

      const ids = sculptures.map((s) => s.id);
      images = await db.query.sculptureImage.findMany({
        where: {
          sculptureId: { OR: ids },
        },
      });
    }

    const works = createSculptureWorkObject(sculptures, images);

    return withServerCache(
      CACHE_KEYS.SCULPTURE.BY_CATEGORY(data),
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

export const getAdminSculptureCategoriesFn = createServerFn().handler(
  async () => {
    const sculptures = await db.query.sculpture.findMany({
      columns: { createdAt: false },
      orderBy: { date: "desc" },
    });
    const images = await db.query.sculptureImage.findMany();
    const works = createSculptureWorkObject(sculptures, images);

    const categories = await db.query.sculptureCategory.findMany({
      orderBy: { value: "asc" },
    });
    return createAdminCategoryObjects(categories, works, TYPE.SCULPTURE);
  },
);

export const createSculptureFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: FormData) => {
    if (!(data instanceof FormData)) throw new Error("Expected FormData");
    return data;
  })
  .handler(async ({ data: formData }) => {
    const rawFormData = Object.fromEntries(formData);
    const title = String(rawFormData.title ?? "").trim();
    const type = TYPE.SCULPTURE;
    const filesToAdd = formData.getAll("filesToAdd") as File[] | null;
    const images: Image[] = [];

    try {
      if (await db.query.sculpture.findFirst({ where: { title } })) {
        return {
          message: `Erreur : le titre "${title}" existe déjà`,
          isError: true,
        };
      }

      if (!filesToAdd || filesToAdd.length === 0)
        return {
          message: `Erreur : aucune image à enregistrer`,
          isError: true,
        };

      for await (const file of filesToAdd) {
        if (file.size > 0) {
          const image = await resizeAndSaveImages(file, title, type, false);
          images.push(image);
        }
      }

      if (images.length === 0)
        return {
          message: `Erreur : aucune image à enregistrer`,
          isError: true,
        };

      const data = createSculptureData(rawFormData);
      const sculptureId = await db
        .insert(sculpture)
        .values(data)
        .$returningId();

      const imagesWithId = images.map((image) => {
        return { ...image, sculptureId: sculptureId[0].id };
      });
      await db.insert(sculptureImage).values(imagesWithId);

      clearServerCache(CACHE_KEYS.SCULPTURE.PREFIX);

      return { message: `Sculpture ajoutée`, isError: false };
    } catch (err) {
      if (images.length > 0) {
        for await (const image of images) {
          await deleteFile(type, image.filename);
        }
      }
      console.error("[createSculptureFn]", err);

      return {
        message:
          err instanceof PublicError
            ? err.message
            : "Erreur serveur lors de la sauvegarde. Aucun ajout.",
        isError: true,
      };
    }
  });

export const updateSculptureFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: FormData) => {
    if (!(data instanceof FormData)) throw new Error("Expected FormData");
    return data;
  })
  .handler(async ({ data: formData }) => {
    const rawFormData = Object.fromEntries(formData);
    const type = TYPE.SCULPTURE;
    const id = Number(rawFormData.id ?? "");
    const title = String(rawFormData.title ?? "").trim();
    const filesToAdd = formData.getAll("filesToAdd") as File[] | null;
    const oldCategoryId = Number(rawFormData.oldCategoryId) || null;
    const filenamesToDelete = formData.getAll("filenamesToDelete") as
      string[] | null;
    let images: Image[] = [];

    try {
      const toUpdate = await db.query.sculpture.findFirst({ where: { id } });
      if (!toUpdate)
        return { message: `Erreur : sculpture introuvable`, isError: true };

      const titleAlreadyExists = await db.query.sculpture.findFirst({
        where: { NOT: { id }, title },
      });
      if (titleAlreadyExists)
        return {
          message: `Erreur : Le titre "${title}" existe déjà`,
          isError: true,
        };

      if (filesToAdd && filesToAdd.length > 0) {
        for await (const file of filesToAdd) {
          if (file.size > 0) {
            const imageSaved = await resizeAndSaveImages(
              file,
              title,
              type,
              false,
            );
            images.push(imageSaved);
          }
        }
      }

      const data = createSculptureData(rawFormData);
      await db.update(sculpture).set(data).where(eq(sculpture.id, id));

      if (images.length > 0) {
        const imagesWithId = images.map((image) => {
          return { ...image, sculptureId: id };
        });
        await db.insert(sculptureImage).values(imagesWithId);
      }

      if (filenamesToDelete && filenamesToDelete.length > 0) {
        for (const filename of filenamesToDelete) {
          await deleteFile(type, filename);
        }
        await db
          .delete(sculptureImage)
          .where(inArray(sculptureImage.filename, filenamesToDelete));
        await db
          .update(sculptureCategory)
          .set({ imageFilename: "" })
          .where(inArray(sculptureCategory.imageFilename, filenamesToDelete));
      }

      if (oldCategoryId) {
        const images = await db.query.sculptureImage.findMany({
          where: { sculptureId: id },
        });
        const filenames = images.map((image) => image.filename);
        await db
          .update(sculptureCategory)
          .set({ imageFilename: "" })
          .where(inArray(sculptureCategory.imageFilename, filenames));
      }

      clearServerCache(CACHE_KEYS.SCULPTURE.PREFIX);

      return { message: "Sculpture modifiée", isError: false };
    } catch (err) {
      if (images.length > 0) {
        for await (const image of images) {
          await deleteFile(type, image.filename);
        }
      }
      console.error("[updateSculptureFn]", err);

      return {
        message:
          err instanceof PublicError
            ? err.message
            : "Erreur serveur lors de la sauvegarde. Aucune modification appliquée.",
        isError: true,
      };
    }
  });

export const deleteSculptureFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { id: number }) => data)
  .handler(async ({ data: { id } }) => {
    try {
      const toDelete = await db.query.sculpture.findFirst({
        where: { id },
      });

      if (!toDelete)
        return { message: `Erreur : sculpture introuvable`, isError: true };

      const images = await db.query.sculptureImage.findMany({
        where: { sculptureId: toDelete.id },
      });
      const filenames = images.map((image) => image.filename);
      for (const filename of filenames) {
        await deleteFile(TYPE.SCULPTURE, filename);
      }
      await db
        .delete(sculptureImage)
        .where(inArray(sculptureImage.filename, filenames));
      await db
        .update(sculptureCategory)
        .set({ imageFilename: "" })
        .where(inArray(sculptureCategory.imageFilename, filenames));

      await db.delete(sculpture).where(eq(sculpture.id, id));

      clearServerCache(CACHE_KEYS.SCULPTURE.PREFIX);

      return { message: `Sculpture supprimée`, isError: false };
    } catch (e) {
      return { message: `Erreur à la suppression`, isError: true };
    }
  });

export const createSculptureCategoryFn = createServerFn({ method: "POST" })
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
      const alreadyExists = await db.query.sculptureCategory.findFirst({
        where: { value },
      });
      if (alreadyExists)
        return {
          message: "Erreur : nom de catégorie déjà existant",
          isError: true,
        };

      await db.insert(sculptureCategory).values(data);

      clearServerCache(CACHE_KEYS.SCULPTURE.PREFIX);

      return { message: "Catégorie ajoutée", isError: false };
    } catch (e) {
      return { message: "Erreur à la création", isError: true };
    }
  });

export const updateSculptureCategoryFn = createServerFn({ method: "POST" })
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
      const catToUpdate = await db.query.sculptureCategory.findFirst({
        where: { id },
      });
      if (!catToUpdate) {
        return {
          message: "Erreur : catégorie à modifier inexistante",
          isError: true,
        };
      }

      const valueAlreadyExist = await db.query.sculptureCategory.findFirst({
        where: {
          NOT: { id },
          value,
        },
      });
      if (valueAlreadyExist) {
        return {
          message: "Erreur : nom de la catégorie déjà existant",
          isError: true,
        };
      }

      await db
        .update(sculptureCategory)
        .set(data)
        .where(eq(sculptureCategory.id, id));

      clearServerCache(CACHE_KEYS.SCULPTURE.PREFIX);

      return { message: "Catégorie modifiée", isError: false };
    } catch (e) {
      return { message: "Erreur à la modification", isError: true };
    }
  });

export const deleteSculptureCategoryFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { id: number }) => data)
  .handler(async ({ data: { id } }) => {
    try {
      const toDelete = await db.query.sculptureCategory.findFirst({
        where: { id },
      });
      if (!toDelete) {
        return { message: "Erreur : catégorie inexistante", isError: true };
      }

      await db.delete(sculptureCategory).where(eq(sculptureCategory.id, id));

      clearServerCache(CACHE_KEYS.SCULPTURE.PREFIX);

      return { message: "Catégorie supprimée", isError: false };
    } catch (e) {
      return { message: `Erreur à la suppression : ${e}`, isError: true };
    }
  });
