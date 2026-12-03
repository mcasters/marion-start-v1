import { HTMLProps, JSX, useEffect, useRef, useState } from "react";
import s from "./image.module.css";
import ArrowDown from "~/components/icons/arrowDown";
import DeleteButton from "~/components/admin/common/button/deleteButton";
import { validateFile } from "~/utils/imageUtils";
import { useAlert } from "~/components/admin/context/alertProvider";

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
    let validatedFiles: File[] = [];
    let weight = 0;
    const increaseWeight = (size: number) => (weight += size);
    for await (const file of files) {
      const result = await validateFile(file, increaseWeight, acceptSmallImage);
      if (result.isError) {
        if (inputRef.current) inputRef.current.value = "";
        alert(result.message, result.isError, 5000);
        return;
      }
      validatedFiles.push(file);
    }

    if (!isMultiple) {
      setNewFiles(validatedFiles);
      if (filesPath.length) {
        const filenameToDelete = filesPath[0].substring(
          filesPath[0].lastIndexOf("/") + 1,
        );
        setFilenamesToDelete([filenameToDelete]);
        onDelete(filenameToDelete);
      }
    } else {
      setNewFiles((prev) => [...prev, ...validatedFiles]);
    }
    if (onAdd) onAdd();
  };

  return (
    <div className="inputContainer">
      {filenamesToDelete.map((filename) => (
        <input
          key={filename}
          name={"filenamesToDelete"}
          type="hidden"
          value={filename}
        />
      ))}
      {title && <p className="label">{title}</p>}
      <div className={s.previewExistantImages}>
        {filesPath.length === 0 && newFiles.length === 0 && (
          <p className={s.emptyInfo}>Aucune image</p>
        )}
        {filesPath.map((filepath, i) => {
          const filename = filepath.substring(filepath.lastIndexOf("/") + 1);
          return (
            <div key={i} className={s.imageWrapper}>
              <Thumbnail src={filepath} />
              <DeleteButton onDelete={() => handleDelete(filename)} />
            </div>
          );
        })}
      </div>
      <div
        className={`${s.dropZone} ${newFiles.length ? s.highLighted : undefined}`}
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
        <div className={s.previewNewImages}>
          {newFiles.map((file, i) => (
            <div key={i} className={s.imageWrapper}>
              <Thumbnail
                src={URL.createObjectURL(file)}
                width={100}
                height={100}
              />
            </div>
          ))}
        </div>
        <div className={s.dropIcon}>
          <ArrowDown width={50} height={50} />
        </div>
        <div>
          {`Glisser ${isMultiple ? "les" : "la"} photo${isMultiple ? "s" : ""} ou cliquer`}
          <br />
          <small>(jpeg, jpg, png, webp ou tiff)</small>
        </div>
        <input
          ref={inputRef}
          type="file"
          name={isMain ? "mainFileToAdd" : "filesToAdd"}
          onChange={async (e) => {
            const files = e.target.files;
            if (files) await handleAdd(files);
          }}
          multiple={isMultiple}
          accept="image/jpeg,image/png,image/webp,image/tiff,.tiff,.tif"
          className={s.input}
          required={required && !newFiles.length && !filesPath.length}
        />
      </div>
      {smallImageOption && (
        <label className={s.smallImageLabel}>
          <input
            type="checkbox"
            checked={acceptSmallImage}
            onChange={() => setAcceptSmallImage(!acceptSmallImage)}
          />
          Accepter les images en dessous de 2000 px de large
        </label>
      )}
    </div>
  );
}

const Thumbnail = ({
  src,
  width = 150,
  height = 150,
}: {
  src: string;
  width?: number;
  height?: number;
}): JSX.Element => {
  const [size, setSize] = useState({ naturalWidth: 0, naturalHeight: 0 });
  return (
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
  );
};
