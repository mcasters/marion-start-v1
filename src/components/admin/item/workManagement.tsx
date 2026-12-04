import React, { useEffect, useRef, useState } from "react";
import { AdminCategory, Work } from "~/utils/type";
import { getEmptyWork, getThumbnailSrc } from "~/utils/commonUtils";
import SelectableList from "~/components/admin/common/selectableList/selectableList";
import SelectableRow from "~/components/admin/common/selectableList/selectableRow";
import FilterComponent from "~/components/admin/common/selectableList/filterComponent";
import WorkForm from "~/components/admin/item/form/workForm";
import { TYPE } from "~/db/schema";
import {
  getCreateItemFn,
  getDeleteItemFn,
  getUpdateItemFn,
} from "~/server-functions";
import s from "~/components/admin/common/dialog.module.css";

interface Props {
  works: Work[];
  categories: AdminCategory[];
  type: TYPE.PAINTING | TYPE.SCULPTURE | TYPE.DRAWING;
}
export default function WorkManagement({ works, categories, type }: Props) {
  const [editingWork, setEditingWork] = useState<Work | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (editingWork) dialogRef.current?.showModal();
    else dialogRef.current?.close();
  }, [editingWork]);

  return (
    <>
      <SelectableList
        key="works"
        items={works}
        renderRow={(work) => (
          <SelectableRow
            part1={work.title}
            part2={
              categories.find((category) => category.id === work.categoryId)
                ?.value || " "
            }
            part3={new Date(work.date).getFullYear().toString()}
            part4={work.isOut ? "sortie" : "Non sortie"}
            imageSrc={getThumbnailSrc(work)}
            deleteFn={() => getDeleteItemFn(type)({ data: { id: work.id } })}
          />
        )}
        onDoubleClick={(work) => setEditingWork(work)}
        renderFilter={(getFilteredItems) => (
          <FilterComponent
            works={works}
            categories={categories}
            onFilter={getFilteredItems}
            type={type}
          />
        )}
      />
      <button
        onClick={() => setEditingWork(getEmptyWork(type))}
        className="adminButton"
      >
        Ajouter
      </button>
      <dialog
        ref={dialogRef}
        onClose={() => setEditingWork(null)}
        className={s.dialog}
        style={{ width: 850 }}
      >
        {editingWork && (
          <>
            <h2
              style={{ fontSize: "var(--font-size-title2)" }}
            >{`${editingWork.id === 0 ? "Ajout" : "Modification"}`}</h2>
            <WorkForm
              key={editingWork.id}
              work={editingWork}
              categories={categories}
              onClose={() => setEditingWork(null)}
              fn={
                editingWork.id === 0
                  ? getCreateItemFn(type)
                  : getUpdateItemFn(type)
              }
            />
          </>
        )}
      </dialog>
    </>
  );
}
