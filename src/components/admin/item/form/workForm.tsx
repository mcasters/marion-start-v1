import React, { useRef, useState } from "react";
import s from "~/components/admin/admin.module.css";
import { Category, Work } from "~/utils/type";
import ImageInput from "~/components/admin/common/image/imageInput";
import { TYPE } from "~/db/schema";
import { useAlert } from "~/components/admin/context/alertProvider";
import { useRouter } from "@tanstack/react-router";
import FormButtons from "~/components/admin/common/button/FormButtons";

interface Props {
  work: Work;
  onClose: () => void;
  categories?: Category[];
  serverFn: ({ data }: { data: FormData }) => Promise<{
    message: string;
    isError: boolean;
  }>;
}

export default function WorkForm({
  work,
  onClose,
  categories,
  serverFn,
}: Props) {
  const alert = useAlert();
  const router = useRouter();
  const type = work.type;
  const isSculpture = type === TYPE.SCULPTURE;
  const [workItem, setWorkItem] = useState<Work>(work);
  const formRef = useRef<HTMLFormElement>(null);
  const [isValid, setIsValid] = useState<boolean>(false);

  const action = async (formData: FormData) => {
    const { message, isError } = await serverFn({ data: formData });
    alert(message, isError);
    if (!isError) {
      onClose();
      await router.invalidate();
    }
  };

  const checkForm = () => {
    if (formRef.current)
      setIsValid(formRef.current.checkValidity() && workItem !== work);
  };

  return (
    <form action={action} ref={formRef} onChange={checkForm}>
      <input name="type" type="hidden" value={work.type} />
      <input name="id" type="hidden" value={work.id} />
      {work.categoryId !== workItem.categoryId && (
        <input
          name="oldCategoryId"
          type="hidden"
          value={String(work.categoryId)}
        />
      )}
      <div className={s.columnWrapper}>
        <label>
          Titre *
          <input
            name="title"
            type="text"
            value={workItem.title}
            onChange={(e) =>
              setWorkItem({ ...workItem, title: e.target.value })
            }
            required
          />
        </label>
        <label>
          Catégorie
          <select
            name="categoryId"
            value={workItem.categoryId ?? 0}
            onChange={(e) =>
              setWorkItem({ ...workItem, categoryId: Number(e.target.value) })
            }
          >
            <option value={0}>-- Aucune catégorie --</option>
            {categories &&
              categories.map((cat) => {
                if (cat.value !== "Sans catégorie")
                  return (
                    <option key={cat.id} value={cat.id}>
                      {cat.value}
                    </option>
                  );
              })}
          </select>
        </label>
        <label>
          Date *
          <input
            name="date"
            type="date"
            value={workItem.date.toISOString().substring(0, 10)}
            onChange={(e) => {
              const parsedDate = new Date(e.target.value);
              const isValid = !isNaN(parsedDate.getTime());
              setWorkItem({
                ...workItem,
                date: isValid ? parsedDate : new Date(),
              });
            }}
            required
          />
        </label>
        <label>
          Technique *
          <input
            name="technique"
            type="text"
            value={workItem.technique}
            onChange={(e) =>
              setWorkItem({ ...workItem, technique: e.target.value })
            }
            required
          />
        </label>
        <div className={s.flexPart}>
          <label>
            Hauteur*
            <input
              name="height"
              type="number"
              placeholder="cm"
              value={workItem.height === 0 ? "" : workItem.height.toString()}
              onChange={(e) =>
                setWorkItem({ ...workItem, height: Number(e.target.value) })
              }
              required
            />
          </label>
          <label>
            Largeur*
            <input
              name="width"
              type="number"
              placeholder="cm"
              value={workItem.width === 0 ? "" : workItem.width.toString()}
              onChange={(e) =>
                setWorkItem({ ...workItem, width: Number(e.target.value) })
              }
              required
            />
          </label>
          {isSculpture && (
            <label>
              Profond.*
              <input
                name="length"
                type="number"
                placeholder="cm"
                value={workItem.length === 0 ? "" : workItem.length.toString()}
                onChange={(e) =>
                  setWorkItem({ ...workItem, length: Number(e.target.value) })
                }
                required
              />
            </label>
          )}
        </div>
        <div className={s.doubleHeight}>
          <div className={`${s.flexPart} ${s.withMarginTop}`}>
            <input
              id="isToSell"
              name="isToSell"
              type="checkbox"
              checked={workItem.isToSell}
              onChange={(e) => {
                const isToSell = e.target.checked;
                setWorkItem({
                  ...workItem,
                  isToSell,
                  sold: isToSell ? false : workItem.sold,
                });
              }}
            />
            <label htmlFor="isToSell" className="labelCheckbox">
              À vendre
            </label>
            {workItem.isToSell && (
              <input
                name="price"
                type="number"
                placeholder="Prix (facultatif)"
                value={!workItem.price ? "" : workItem.price}
                onChange={(e) =>
                  setWorkItem({ ...workItem, price: Number(e.target.value) })
                }
                className={s.optionInput}
              />
            )}
          </div>
          <div className={s.flexPart}>
            <input
              id="sold"
              name="sold"
              type="checkbox"
              checked={workItem.sold}
              onChange={(e) => {
                const sold = e.target.checked;
                setWorkItem({
                  ...workItem,
                  sold,
                  isToSell: sold ? false : workItem.isToSell,
                });
              }}
            />
            <label htmlFor="sold" className="labelCheckbox">
              Vendu
            </label>
            {workItem.sold && (
              <input
                name="price"
                type="number"
                placeholder="Prix (facultatif)"
                value={!workItem.price ? "" : workItem.price}
                onChange={(e) =>
                  setWorkItem({ ...workItem, price: Number(e.target.value) })
                }
                className={s.optionInput}
              />
            )}
          </div>
          <div className={s.flexPart}>
            <input
              id="isOut"
              name="isOut"
              type="checkbox"
              checked={workItem.isOut}
              onChange={(e) =>
                setWorkItem({ ...workItem, isOut: e.target.checked })
              }
            />
            <label htmlFor="isOut" className="labelCheckbox">
              Sortie
            </label>
            {workItem.isOut && (
              <textarea
                name="outInformation"
                placeholder="Information de sortie (facultatif)"
                value={workItem.outInformation}
                onChange={(e) =>
                  setWorkItem({ ...workItem, outInformation: e.target.value })
                }
                rows={2}
                className={s.optionInput}
              />
            )}
          </div>
        </div>
        <label>
          Description
          <textarea
            name="description"
            value={workItem.description}
            onChange={(e) =>
              setWorkItem({ ...workItem, description: e.target.value })
            }
            rows={3}
            placeholder="(Facultative)"
          />
        </label>
      </div>
      <br />
      <ImageInput
        filesPath={workItem.images.map(
          (image) => `/images/${work.type}/sm/${image.filename}`,
        )}
        isMultiple={isSculpture}
        smallImageOption={true}
        title={isSculpture ? "Images * :" : "Image * :"}
        onDelete={(filename: string) => {
          const images = workItem.images.filter(
            (image) => image.filename !== filename,
          );
          setWorkItem({ ...workItem, images });
        }}
        onValidityChange={checkForm}
        required
      />
      <br />
      <FormButtons onCancel={onClose} disabled={!isValid} alwaysCancelable />
    </form>
  );
}
