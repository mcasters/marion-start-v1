import { HTMLProps, JSX, useEffect, useRef, useState } from "react";
import s from "./image.module.css";
import ArrowDown from "~/components/icons/arrowDown";
import DeleteButton from "~/components/admin/common/button/deleteButton";
import { useAlert } from "~/components/admin/context/alertProvider";
import { checkImageDimensions } from "~/utils/imageUtils";
import { MESSAGE } from "~/constants/admin";
import { IMAGE } from "~/constants/image";

interface Props extends HTMLProps<HTMLInputElement> {
  filesPath: string[];
  smallImageOption: boolean;
  isMultiple?: boolean;
  onDelete: (filename: string) => void;
  onAdd?: () => void;
  isMain?: boolean;
  required?: boolean;
  title?: string;
}

export default function ImageInput({
  filesPath,
  smallImageOption,
  isMultiple = false,
  onDelete,
  onAdd,
  isMain = false,
  required = false,
  title = "",
}: Props): JSX.Element {
  const alert = useAlert();
  const [acceptSmallImage, setAcceptSmallImage] = useState<boolean>(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const [filenamesToDelete, setFilenamesToDelete] = useState<string[]>([]);
  const [newFiles, setNewFiles] = useState<File[]>([]);

  useEffect(() => {
    const dataTransfer = new DataTransfer();
    newFiles.forEach((file) => dataTransfer.items.add(file));
    if (inputRef.current) inputRef.current.files = dataTransfer.files;
  }, [newFiles]);

  const handleDelete = (filename: string) => {
    setFilenamesToDelete((prev) =>
      isMultiple ? [...prev, filename] : [filename],
    );
    if (onDelete) onDelete(filename);
  };

  const handleAdd = async (fileList: FileList) => {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    const existingWeight = isMultiple
      ? newFiles.reduce((total, f) => total + f.size, 0)
      : 0;
    const addedWeight = files.reduce((total, f) => total + f.size, 0);

    if (existingWeight + addedWeight > IMAGE.MAX_SIZE_Mo_UPLOAD * 1024 * 1024) {
      if (inputRef.current) inputRef.current.value = "";
      alert(MESSAGE.error_sizeUpload, true, 5000);
      return;
    }

    if (!acceptSmallImage) {
      const results = await Promise.all(files.map(checkImageDimensions));

      if (results.includes(false)) {
        if (inputRef.current) inputRef.current.value = "";
        alert(MESSAGE.error_imageSize, true, 5000);
        return;
      }
    }

    if (!isMultiple) {
      setNewFiles(files);
      if (filesPath.length > 0) {
        const filenameToDelete = filesPath[0].substring(
          filesPath[0].lastIndexOf("/") + 1,
        );
        setFilenamesToDelete([filenameToDelete]);
        onDelete(filenameToDelete);
      }
    } else {
      setNewFiles((prev) => [...prev, ...files]);
    }
    if (inputRef.current) inputRef.current.value = "";
    if (onAdd) onAdd();
  };

  return (
    <>
      {filenamesToDelete.map((filename) => (
        <input
          key={filename}
          name={"filenamesToDelete"}
          type="hidden"
          value={filename}
        />
      ))}
      {title && <p className="label">{title}</p>}
      {filesPath.length === 0 && newFiles.length === 0 && <p>Aucune image</p>}
      {filesPath.map((filepath, i) => {
        const filename = filepath.substring(filepath.lastIndexOf("/") + 1);
        return (
          <Thumbnail
            key={i}
            src={filepath}
            onDelete={() => handleDelete(filename)}
          />
        );
      })}
      <div
        className={`${s.dropZone} ${newFiles.length > 0 ? s.highLighted : undefined}`}
        onClick={() => {
          if (inputRef.current) inputRef.current.click();
        }}
        onDrop={async (e) => {
          e.preventDefault();
          if (e.dataTransfer) {
            const droppedFiles = e.dataTransfer.files;
            if (droppedFiles.length > 0) await handleAdd(droppedFiles);
          }
        }}
        onDragOver={(e) => e.preventDefault()}
      >
        <input
          ref={inputRef}
          type="file"
          name={isMain ? "mainFileToAdd" : "filesToAdd"}
          onChange={async (e) => {
            const files = e.target.files;
            if (files) await handleAdd(files);
          }}
          multiple={isMultiple}
          accept="image/jpeg,image/png,image/webp,image/tiff"
          className={s.srOnly}
          required={required && newFiles.length === 0 && filesPath.length === 0}
        />
        <div className={s.previewNewImages}>
          {newFiles.map((file, i) => (
            <div key={i} className={s.imageWrapper}>
              <Thumbnail
                src={URL.createObjectURL(file)}
                onDelete={() =>
                  setNewFiles((prev) => prev.filter((f) => f !== file))
                }
                width={100}
                height={100}
              />
            </div>
          ))}
        </div>
        <div className={s.infos}>
          <ArrowDown width={50} height={50} />
          <br />
          {`Cliquer ou glisser ${isMultiple ? "les" : "la"} photo${isMultiple ? "s" : ""}`}
          <br />
          <small>(jpeg, jpg, png, webp ou tiff)</small>
        </div>
      </div>
      {smallImageOption && (
        <label
          className={s.smallImageLabel}
          title={
            "Accepter les images en dessous de 2000 px de large pour les formats paysage, ou en dessous de 2000px de hauteur pour les format portrait"
          }
        >
          <input
            type="checkbox"
            checked={acceptSmallImage}
            onChange={() => setAcceptSmallImage(!acceptSmallImage)}
          />
          Accepter les images en dessous de 2000 px
        </label>
      )}
    </>
  );
}

const Thumbnail = ({
  src,
  onDelete,
  width = 150,
  height = 150,
}: {
  src: string;
  onDelete: () => void;
  width?: number;
  height?: number;
}): JSX.Element => {
  const [size, setSize] = useState({ naturalWidth: 0, naturalHeight: 0 });
  return (
    <div className={s.imageWrapper}>
      <img
        src={src}
        onLoad={(e) => {
          const { naturalWidth, naturalHeight } = e.target as HTMLImageElement;
          setSize({ naturalWidth, naturalHeight });
        }}
        width={size.naturalWidth}
        height={size.naturalHeight}
        alt="Preview"
        style={
          size.naturalWidth / size.naturalHeight >= 1.03
            ? {
                width,
                height: "auto",
              }
            : {
                width: "auto",
                height,
              }
        }
        className={s.image}
      />
      <DeleteButton onDelete={onDelete} />
    </div>
  );
};
