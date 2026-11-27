import { createPostData, createPostObject } from "~/utils/workUtils";
import { post, postImage, TYPE } from "~/db/schema";
import { db } from "~/db";
import {
  deleteFile,
  resizeAndSaveImages,
} from "~/server-functions/serverUtils";
import { asc, eq, inArray } from "drizzle-orm";
import { createServerFn } from "@tanstack/react-start";
import { notFound } from "@tanstack/react-router";
import { authMiddleware } from "~/utils/middleware/authMiddleware";
import { Image } from "~/lib/type";
import { PublicError } from "~/server-functions/errors";

export const getPostsFn = createServerFn().handler(async () => {
  const rows = await db
    .select({
      post: post,
      postImage: postImage,
    })
    .from(post)
    .innerJoin(postImage, eq(postImage.postId, post.id))
    .orderBy(asc(post.date));

  return createPostObject(rows);
});

export const getPostFn = createServerFn({ method: "POST" })
  .validator((d: { id: string }) => d)
  .handler(async ({ data }) => {
    const { id } = data;
    const postRow = await db
      .select({
        post: post,
        postImage: postImage,
      })
      .from(post)
      .where(eq(post.id, Number(id)))
      .innerJoin(postImage, eq(postImage.postId, Number(id)))
      .orderBy(asc(post.date));

    if (postRow.length === 0) throw notFound();
    return createPostObject(postRow)[0];
  });

export const createPostFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: FormData) => {
    if (!(data instanceof FormData)) throw new Error("Expected FormData");
    return data;
  })
  .handler(async ({ data: formData }) => {
    const rawFormData = Object.fromEntries(formData);
    const title = String(rawFormData.title ?? "").trim();
    const type = TYPE.POST;
    const mainFileToAdd = formData.get("mainFileToAdd") as File | null;
    const filesToAdd = formData.getAll("filesToAdd") as File[] | null;
    const images: Image[] = [];

    try {
      if (await db.query.post.findFirst({ where: { title } }))
        return {
          message: `Erreur : le titre "${title}" existe déjà`,
          isError: true,
        };

      if (mainFileToAdd && mainFileToAdd.size > 0) {
        const image = await resizeAndSaveImages(
          mainFileToAdd,
          title,
          type,
          true,
        );
        images.push(image);
      }

      if (filesToAdd && filesToAdd.length > 0) {
        for await (const file of filesToAdd) {
          if (file.size > 0) {
            const image = await resizeAndSaveImages(file, title, type, false);
            images.push(image);
          }
        }
      }

      const data = createPostData(rawFormData);
      const newId = await db.insert(post).values(data).$returningId();

      if (images.length > 0) {
        const imagesWithId = images.map((image) => {
          return { ...image, postId: newId[0].id };
        });
        await db.insert(postImage).values(imagesWithId);
      }

      return { message: `Post ajouté`, isError: false };
    } catch (err) {
      if (images.length > 0) {
        for await (const image of images) {
          await deleteFile(type, image.filename);
        }
      }
      console.error("[createPostFn]", err);

      return {
        message:
          err instanceof PublicError
            ? err.message
            : "Erreur serveur lors de la sauvegarde. Aucun ajout.",
        isError: true,
      };
    }
  });

export const updatePostFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: FormData) => {
    if (!(data instanceof FormData)) throw new Error("Expected FormData");
    return data;
  })
  .handler(async ({ data: formData }) => {
    const rawFormData = Object.fromEntries(formData);
    const type = TYPE.POST;
    const id = Number(rawFormData.id);
    const title = String(rawFormData.title ?? "").trim();
    const mainFileToAdd = formData.get("mainFileToAdd") as File | null;
    const filesToAdd = formData.getAll("filesToAdd") as File[] | null;
    const filenamesToDelete = formData.getAll("filenamesToDelete") as
      string[] | null;
    let images: Image[] = [];

    try {
      const toUpdate = await db.query.post.findFirst({
        where: { id },
      });
      if (!toUpdate)
        return { message: `Erreur : post introuvable`, isError: true };

      const titleAlreadyExists = await db.query.post.findFirst({
        where: { NOT: { id }, title },
      });
      if (titleAlreadyExists)
        return {
          message: `Erreur : le titre "${title}" existe déjà`,
          isError: true,
        };

      if (mainFileToAdd && mainFileToAdd.size > 0) {
        const mainImage = await resizeAndSaveImages(
          mainFileToAdd,
          title,
          type,
          true,
        );
        images.push(mainImage);
      }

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

      const data = createPostData(rawFormData);
      await db.update(post).set(data).where(eq(post.id, id));

      if (images.length > 0) {
        const imagesWithId = images.map((image) => {
          return { ...image, postId: id };
        });
        await db.insert(postImage).values(imagesWithId);
      }

      if (filenamesToDelete && filenamesToDelete.length > 0) {
        for (const filename of filenamesToDelete) {
          await deleteFile(type, filename);
        }
        await db
          .delete(postImage)
          .where(inArray(postImage.filename, filenamesToDelete));
      }

      return { message: "Post modifié", isError: false };
    } catch (err) {
      if (images.length > 0) {
        for await (const image of images) {
          await deleteFile(type, image.filename);
        }
      }
      console.error("[updatePostFn]", err);

      return {
        message:
          err instanceof PublicError
            ? err.message
            : "Erreur serveur lors de la sauvegarde. Aucune modification appliquée.",
        isError: true,
      };
    }
  });

export const deletePostFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { id: number }) => data)
  .handler(async ({ data: { id } }) => {
    try {
      const toDelete = await db.query.post.findFirst({
        where: { id },
      });
      if (!toDelete)
        return { message: `Erreur : post introuvable`, isError: true };

      const images = await db.query.postImage.findMany({
        where: { postId: toDelete.id },
      });
      const filenames = images.map((image) => image.filename);
      for (const filename of filenames) {
        await deleteFile(TYPE.POST, filename);
      }
      await db.delete(postImage).where(inArray(postImage.filename, filenames));

      await db.delete(post).where(eq(post.id, id));

      return { message: `Post supprimé`, isError: false };
    } catch (e) {
      return { message: `Erreur à la suppression`, isError: true };
    }
  });
