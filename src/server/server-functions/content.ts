import { db } from "~/db";
import { content, contentImage, LABEL, TYPE } from "~/db/schema";
import { eq } from "drizzle-orm";
import { createServerFn } from "@tanstack/react-start";
import {
  deleteFile,
  resizeAndSaveImages,
} from "~/server/utils/fileServerUtils";
import { authMiddleware } from "~/server/middleware/authMiddleware";
import { Content, Image } from "~/utils/type";
import {
  CACHE_KEYS,
  clearServerCache,
  TIME_CACHE,
  withServerCache,
} from "~/server/cache";

export const getHomeTextFn = createServerFn().handler(
  async (): Promise<string> => {
    const content = await db.query.content.findFirst({
      columns: { text: true },
      where: { label: LABEL.INTRO },
    });
    return withServerCache(
      CACHE_KEYS.CONTENT.HOME_TEXT,
      TIME_CACHE,
      async () => content?.text ?? "",
    );
  },
);

export const getHomeImagesFn = createServerFn().handler(
  async (): Promise<Image[]> => {
    return withServerCache(
      CACHE_KEYS.CONTENT.HOME_IMAGE,
      TIME_CACHE,
      async () =>
        db
          .select({
            filename: contentImage.filename,
            width: contentImage.width,
            height: contentImage.height,
            isMain: contentImage.isMain,
          })
          .from(content)
          .where(eq(content.label, LABEL.SLIDER))
          .innerJoin(contentImage, eq(contentImage.contentId, content.id)),
    );
  },
);

export const getContactContentFn = createServerFn().handler(
  async (): Promise<Content> => {
    const contents = await db.query.content.findMany({
      columns: { label: true, text: true },
      where: {
        label: {
          OR: [LABEL.ADDRESS, LABEL.PHONE, LABEL.EMAIL, LABEL.TEXT_CONTACT],
        },
      },
    });

    const content = {} as Content;
    for (let i = 0; i < contents.length; i++) {
      content[contents[i].label as LABEL] = contents[i].text;
    }
    return withServerCache(
      CACHE_KEYS.CONTENT.CONTACT,
      TIME_CACHE,
      async () => content,
    );
  },
);

export const getPresentationContentFn = createServerFn().handler(
  async (): Promise<{ content: Content; image: Image | undefined }> => {
    const contents = await db.query.content.findMany({
      columns: { id: true, label: true, text: true },
      where: {
        label: {
          OR: [LABEL.DEMARCHE, LABEL.INSPIRATION, LABEL.PRESENTATION],
        },
      },
    });

    let imageId = null;
    const content = {} as Content;
    for (let i = 0; i < contents.length; i++) {
      content[contents[i].label as LABEL] = contents[i].text;
      if (contents[i].label === LABEL.PRESENTATION) imageId = contents[i].id;
    }

    let image: Image | undefined;
    if (imageId)
      image = await db.query.contentImage.findFirst({
        where: { contentId: imageId },
      });

    return withServerCache(
      CACHE_KEYS.CONTENT.PRESENTATION,
      TIME_CACHE,
      async () => {
        return { content, image };
      },
    );
  },
);

export const updateContentFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { key: LABEL; text: string }) => data)
  .handler(async ({ data }) => {
    try {
      const res = await db
        .update(content)
        .set({ text: data.text })
        .where(eq(content.label, data.key));

      if (res[0].affectedRows === 0)
        await db.insert(content).values({
          label: data.key,
          text: data.text,
        });

      clearServerCache(CACHE_KEYS.CONTENT.PREFIX);

      return { message: "Enregistré", isError: false };
    } catch (e) {
      return { message: "Erreur à l'enregistrement", isError: true };
    }
  });

export const updateImageContentFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: FormData) => d)
  .handler(async ({ data }) => {
    const label = data.get("key") as LABEL;

    try {
      if (label === LABEL.SLIDER) await updateImageSlider(data);
      else await updateImagePresentation(data);

      clearServerCache(CACHE_KEYS.CONTENT.PREFIX);

      return { message: "Enregistré", isError: false };
    } catch (e) {
      return { message: `Erreur à l'enregistrement : ${e}`, isError: true };
    }
  });

const updateImageSlider = async (formData: FormData) => {
  const filesToAdd = formData.getAll("filesToAdd") as File[] | null;
  const filenamesToDelete = formData.getAll("filenamesToDelete") as
    string[] | null;

  if (filesToAdd && filesToAdd.length > 0) {
    const isMain = formData.get("isMain") === "true";
    const title = isMain ? "mobileSlider" : "desktopSlider";
    await saveContentImage(LABEL.SLIDER, filesToAdd, title, isMain);
  }

  if (filenamesToDelete && filenamesToDelete.length > 0)
    for await (const filename of filenamesToDelete) {
      await deleteImageContent(filename);
    }
};

const updateImagePresentation = async (formData: FormData) => {
  const filesToAdd = formData.getAll("filesToAdd") as File[] | null;
  const filenamesToDelete = formData.get("filenamesToDelete") as string | null;

  if (filesToAdd && filesToAdd.length > 0)
    await saveContentImage(
      LABEL.PRESENTATION,
      filesToAdd,
      "presentation",
      false,
    );

  if (filenamesToDelete) await deleteImageContent(filenamesToDelete);
};

const saveContentImage = async (
  label: LABEL,
  filesToAdd: File[],
  title: string,
  isMain: boolean,
) => {
  const _content = await db.query.content.findFirst({ where: { label } });
  let contentId;

  if (!_content) {
    const newContent = await db
      .insert(content)
      .values({
        label,
        text: "",
        title: "",
      })
      .$returningId();
    contentId = newContent[0].id;
  } else contentId = _content.id;

  for await (const file of filesToAdd) {
    if (file.size > 0) {
      const image = await resizeAndSaveImages(
        file,
        title,
        TYPE.MISCELLANEOUS,
        isMain,
      );

      if (image)
        await db.insert(contentImage).values({
          filename: image.filename,
          width: image.width,
          height: image.height,
          isMain,
          contentId,
        });
    }
  }
};

const deleteImageContent = async (filename: string) => {
  await deleteFile(TYPE.MISCELLANEOUS, filename);
  await db.delete(contentImage).where(eq(contentImage.filename, filename));
};
