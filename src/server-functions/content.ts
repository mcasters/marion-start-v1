import { db } from "~/db";
import { content, contentImage, LABEL, TYPE } from "~/db/schema";
import { eq } from "drizzle-orm";
import { createServerFn } from "@tanstack/react-start";
import {
  deleteFile,
  resizeAndSaveImages,
} from "~/server-functions/serverUtils";
import { authMiddleware } from "~/utils/middleware/authMiddleware";
import { Contact } from "~/utils/type";

export const getHomeTextFn = createServerFn().handler(async () => {
  const content = await db.query.content.findFirst({
    columns: { text: true },
    where: { label: LABEL.INTRO },
  });
  return content?.text;
});

export const getHomeImagesFn = createServerFn().handler(async () =>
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

export const getContactContentFn = createServerFn().handler(
  async (): Promise<Contact> => {
    const contents = await db.query.content.findMany({
      columns: { label: true, text: true },
      where: {
        label: {
          OR: [LABEL.ADDRESS, LABEL.PHONE, LABEL.EMAIL, LABEL.TEXT_CONTACT],
        },
      },
    });
    const record = Object.values(LABEL).reduce(
      (acc, key) => {
        acc[key] = "";
        return acc;
      },
      {} as Record<LABEL, string>,
    );
    for (let i = 0; i < contents.length; i++) {
      record[contents[i].label as LABEL] = contents[i].text;
    }
    return record;
  },
);

export const getPresentationContentFn = createServerFn().handler(async () => {
  const contents = await db.query.content.findMany({
    columns: { id: true, label: true, text: true },
    where: {
      label: {
        OR: [LABEL.DEMARCHE, LABEL.INSPIRATION, LABEL.PRESENTATION],
      },
    },
  });

  const map = new Map();
  for await (const content of contents) {
    if (content.label === LABEL.PRESENTATION) {
      const image = await db.query.contentImage.findFirst({
        where: { contentId: content.id },
      });

      map.set(LABEL.PRESENTATION, {
        text: content.text,
        image,
      });
    } else {
      map.set(content.label, {
        text: content.text,
      });
    }
  }
  return map;
});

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
