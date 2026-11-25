import sharp, { SharpOptions } from "sharp";
import { transformValueToKey } from "~/utils/commonUtils";
import { IMAGE } from "~/constants/image";
import { TYPE } from "~/db/schema";
import { Image } from "~/lib/type";
import fs from "node:fs/promises";
import path from "node:path";

export const resizeAndSaveImages = async (
  file: File,
  title: string = "",
  type:
    | TYPE.PAINTING
    | TYPE.SCULPTURE
    | TYPE.DRAWING
    | TYPE.POST
    | TYPE.MISCELLANEOUS,
  isMain: boolean = false,
): Promise<Image> => {
  const copyright = process.env.TITLE || "";
  const titleString = transformValueToKey(title);
  const newFilename = `${titleString}-${Date.now()}.webp`;
  const baseDir = path.resolve(process.env.PHOTOS_PATH!);

  const dirOriginal = path.join(baseDir, type);
  const dirMD = path.join(baseDir, type, "md");
  const dirSM = path.join(baseDir, type, "sm");

  const filePath = path.resolve(dirOriginal, newFilename);
  const filePathMD = path.resolve(dirMD, newFilename);
  const filePathSM = path.resolve(dirSM, newFilename);

  if (
    !filePath.startsWith(baseDir + path.sep) ||
    !filePathMD.startsWith(baseDir + path.sep) ||
    !filePathSM.startsWith(baseDir + path.sep)
  ) {
    throw new Error(
      "Impossible de traiter ou d'enregistrer la nouvelle image.",
    );
  }

  await Promise.all([
    fs.mkdir(dirOriginal, { recursive: true }),
    fs.mkdir(dirMD, { recursive: true }),
    fs.mkdir(dirSM, { recursive: true }),
  ]);

  const rawBuffer = Buffer.from(await file.arrayBuffer());

  // 1. Redimensionnement haute précision (Lanczos3 par défaut) vers pixels bruts (.raw)
  // Zéro compression intermédiaire = qualité maximale préservée
  const { data: rawPixels, info: outputInfo } = await sharp(rawBuffer, {
    failOn: "none",
  })
    .rotate()
    .toColorspace("srgb")
    .resize({
      width: 2000,
      height: 2000,
      fit: sharp.fit.inside,
      withoutEnlargement: true,
    })
    .raw()
    .toBuffer({ resolveWithObject: true });

  const rawOptions = {
    raw: {
      width: outputInfo.width,
      height: outputInfo.height,
      channels: outputInfo.channels,
    },
  };

  // 2. Génération des 3 formats en parallèle depuis les pixels bruts
  await Promise.all([
    saveConstrainedWebp(rawPixels, rawOptions, filePath, copyright),

    sharp(rawPixels, rawOptions)
      .resize({
        width: IMAGE.MD_PX,
        fit: sharp.fit.inside,
        withoutEnlargement: true,
      })
      .withExif({ IFD0: { Copyright: copyright } })
      .webp({ quality: 86, effort: 5, smartSubsample: false })
      .toFile(filePathMD),

    sharp(rawPixels, rawOptions)
      .resize({
        width: IMAGE.SM_PX,
        fit: sharp.fit.inside,
        withoutEnlargement: true,
      })
      .withExif({ IFD0: { Copyright: copyright } })
      .webp({ quality: 86, effort: 5, smartSubsample: false })
      .toFile(filePathSM),
  ]);

  return {
    filename: newFilename,
    width: outputInfo.width,
    height: outputInfo.height,
    isMain,
  };
};

const saveConstrainedWebp = async (
  rawPixels: Buffer,
  rawOptions: SharpOptions,
  filePath: string,
  copyright: string,
  maxBytes = 250_000,
  quality = 92,
  drop = 6,
): Promise<void> => {
  const outputBuffer = await sharp(rawPixels, rawOptions)
    .webp({
      quality,
      effort: 5,
      smartSubsample: false,
    })
    .withExif({
      IFD0: {
        Copyright: copyright,
      },
    })
    .toBuffer();

  if (outputBuffer.byteLength > maxBytes && quality - drop > 10) {
    return saveConstrainedWebp(
      rawPixels,
      rawOptions,
      filePath,
      copyright,
      maxBytes,
      quality - drop,
      drop,
    );
  }

  await fs.writeFile(filePath, outputBuffer);
};

export const handleAddFiles = async (
  type: TYPE.PAINTING | TYPE.SCULPTURE | TYPE.DRAWING | TYPE.POST,
  formData: FormData,
): Promise<Image[] | null> => {
  const images: Image[] = [];
  const title = formData.get("title") as string;
  const mainFileToAdd = formData.get("mainFileToAdd") as File;
  const filesToAdd = formData.getAll("filesToAdd") as File[];
  if (type === TYPE.POST && mainFileToAdd.size > 0)
    images.push(
      <Image>await resizeAndSaveImages(mainFileToAdd, title, type, true),
    );

  if (filesToAdd.length) {
    for await (const file of filesToAdd) {
      if (file.size > 0)
        images.push(<Image>await resizeAndSaveImages(file, title, type, false));
    }
  }
  return images.length > 0 ? images : null;
};

export const handleRemoveFiles = async (
  type: TYPE.PAINTING | TYPE.SCULPTURE | TYPE.DRAWING | TYPE.POST,
  formData?: FormData,
  filenamesToDelete?: string[],
): Promise<string[] | null> => {
  let _filenamesToDelete: string[] = filenamesToDelete ?? [];

  if (formData) {
    const mainToDelete = formData.get("mainFilenameToDelete") as string;
    const toDelete = formData.get("filenamesToDelete") as string;

    if (mainToDelete) _filenamesToDelete.push(...mainToDelete.split(","));
    if (toDelete) _filenamesToDelete.push(...toDelete.split(","));
  }

  let filenamesDeleted: string[] = [];
  for (const filename of _filenamesToDelete) {
    if (filename !== "") {
      await deleteFile(type, filename);
      filenamesDeleted.push(filename);
    }
  }
  return filenamesDeleted.length > 0 ? filenamesDeleted : null;
};

export const deleteFile = async (
  type:
    | TYPE.PAINTING
    | TYPE.SCULPTURE
    | TYPE.DRAWING
    | TYPE.POST
    | TYPE.MISCELLANEOUS,
  filename: string,
) => {
  const baseDir = path.resolve(process.env.PHOTOS_PATH!);

  const relativePaths = [
    path.join(type, filename),
    path.join(type, "md", filename),
    path.join(type, "sm", filename),
  ];

  await Promise.all(
    relativePaths.map(async (relPath) => {
      const fullPath = path.resolve(baseDir, relPath);

      // Sécurité : s'assurer qu'on reste bien dans PHOTOS_PATH
      if (!fullPath.startsWith(baseDir + path.sep)) return;

      await fs.rm(fullPath, { force: true });
    }),
  );
};
