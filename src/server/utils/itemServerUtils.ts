import { TYPE } from "~/db/schema";
import {
  AdminCategory,
  Category,
  DrawingDb,
  Image,
  PaintingDb,
  Post,
  PostDb,
  PostImageDb,
  SculptureDb,
  SculptureImageDb,
  Work,
} from "~/utils/type";
import { getNoCategory } from "~/utils/common_Client_Server_Utils";
import { transformValueToKey } from "~/server/utils/indexServerUtils";

export const createCommonData = (
  rawFormData: { [k: string]: FormDataEntryValue },
  image: Image | null,
) => {
  const categoryId = Number(rawFormData.categoryId);
  const price = String(rawFormData.price ?? "").trim();
  const rawDate = String(rawFormData.date ?? "").trim();

  const file = image
    ? {
        imageFilename: image.filename,
        imageHeight: image.height,
        imageWidth: image.width,
      }
    : {};

  return {
    title: String(rawFormData.title ?? "").trim(),
    date: rawDate ? new Date(rawDate) : new Date(),
    technique: String(rawFormData.technique ?? "").trim(),
    description: String(rawFormData.description ?? "").trim(),
    height: Number(rawFormData.height) || 0,
    width: Number(rawFormData.width) || 0,
    categoryId: !categoryId || categoryId === 0 ? null : categoryId,
    isToSell: rawFormData.isToSell === "on",
    price: price !== "" ? Number(price) : null,
    sold: rawFormData.sold === "on",
    isOut: rawFormData.isOut === "on",
    outInformation: String(rawFormData.outInformation ?? "").trim(),
    ...file,
  };
};

export const createSculptureData = (rawFormData: {
  [k: string]: FormDataEntryValue;
}) => {
  const common = createCommonData(rawFormData, null);
  return {
    ...common,
    length: Number(rawFormData.length) || 0,
  };
};

export const createPostData = (rawFormData: {
  [k: string]: FormDataEntryValue;
}) => {
  const rawDate = String(rawFormData.date ?? "").trim();

  return {
    title: String(rawFormData.title ?? "").trim(),
    date: rawDate ? new Date(rawDate) : new Date(),
    text: String(rawFormData.text ?? "").trim(),
  };
};
export const createCategoryData = (rawFormData: {
  [k: string]: FormDataEntryValue;
}) => {
  const value = String(rawFormData.value ?? "").trim();

  return {
    key: transformValueToKey(value),
    value,
    title: String(rawFormData.title ?? "").trim(),
    text: String(rawFormData.text ?? "").trim(),
    imageFilename: String(rawFormData.filename ?? "").trim(),
  };
};
export const createWorkObject = (data: PaintingDb | DrawingDb): Work => {
  const { imageFilename, imageHeight, imageWidth, ...rest } = data;
  return {
    ...rest,
    length: 0,
    images: [
      {
        filename: imageFilename,
        width: imageWidth,
        height: imageHeight,
        isMain: false,
      },
    ],
  };
};

export const createSculptureWorkObject = (
  sculptures: SculptureDb[],
  sculptureImages: SculptureImageDb[],
): Work[] => {
  const imagesBySculpture = new Map<number, Image[]>();

  for (const image of sculptureImages) {
    const list = imagesBySculpture.get(image.sculptureId) ?? [];
    list.push(image);
    imagesBySculpture.set(image.sculptureId, list);
  }

  return sculptures.map((s) => ({
    ...s,
    images: imagesBySculpture.get(s.id) ?? [],
  }));
};

export const createPostObject = (
  posts: PostDb[],
  postImages: PostImageDb[],
): Post[] => {
  if (posts.length === 1) {
    return [{ ...posts[0], images: postImages }];
  }
  const imagesByPost = new Map<number, Image[]>();

  for (const image of postImages) {
    const list = imagesByPost.get(image.postId) ?? [];
    list.push(image);
    imagesByPost.set(image.postId, list);
  }

  return posts.map((p) => ({
    ...p,
    images: imagesByPost.get(p.id) ?? [],
  }));
};

export const createAdminCategoryObjects = (
  categories: Category[],
  items: Work[],
  type: TYPE.PAINTING | TYPE.SCULPTURE | TYPE.DRAWING,
): { works: Work[]; categories: AdminCategory[] } => {
  const categoryMap = new Map();
  categories.forEach((category) => {
    categoryMap.set(category.id, {
      ...category,
      filenames: [],
      count: 0,
    });
  });
  categoryMap.set(0, {
    ...getNoCategory(type),
    filenames: [],
    count: 0,
  });
  items.forEach((item) => {
    const itemCategoryId = item.categoryId === null ? 0 : item.categoryId;
    const category = categoryMap.get(itemCategoryId);
    category.count += 1;
    item.images.forEach((image) => {
      category.filenames = category.filenames.concat(image.filename);
    });
    categoryMap.set(itemCategoryId, category);
  });
  if (categoryMap.get(0).count === 0) categoryMap.delete(0);
  return { works: items, categories: [...categoryMap.values()] };
};
