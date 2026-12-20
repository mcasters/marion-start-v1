import React, { useEffect, useRef, useState } from "react";
import { AdminCategory } from "~/utils/type";
import { getEmptyCategory, getThumbnailSrc } from "~/utils/commonUtils";
import SelectableList from "~/components/admin/common/selectableList/selectableList";
import SelectableRow from "~/components/admin/common/selectableList/selectableRow";
import CategoryForm from "~/components/admin/item/form/categoryForm";
import { TYPE } from "~/db/schema";
import {
  getCreateCategoryFn,
  getDeleteCategoryFn,
  getUpdateCategoryFn,
} from "~/server/server-functions";

interface Props {
  categories: AdminCategory[];
  type: TYPE.PAINTING | TYPE.SCULPTURE | TYPE.DRAWING;
}
export default function CategoryManagement({ categories, type }: Props) {
  const [editingCategory, setEditingCategory] = useState<AdminCategory | null>(
    null,
  );
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (editingCategory) dialogRef.current?.showModal();
    else dialogRef.current?.close();
  }, [editingCategory]);

  return (
    <>
      <SelectableList
        key="categories"
        items={categories}
        renderRow={(category) => (
          <SelectableRow
            part1={category.value}
            part2={`${category.count} ${category.workType}(s)`}
            imageSrc={getThumbnailSrc(category)}
            deleteFn={
              category.id === 0 || category.count > 0
                ? undefined
                : () => getDeleteCategoryFn(type)({ data: { id: category.id } })
            }
          />
        )}
        onDoubleClick={(category) => setEditingCategory(category)}
      />
      <button
        onClick={() => setEditingCategory(getEmptyCategory(type))}
        className="adminButton"
      >
        Ajouter
      </button>
      <dialog
        ref={dialogRef}
        onClose={() => setEditingCategory(null)}
        className={"dialog"}
      >
        {editingCategory && (
          <>
            <h2>{`Catégorie : ${editingCategory.id === 0 ? "ajout" : "modification"}`}</h2>
            <CategoryForm
              key={editingCategory.id}
              adminCategory={editingCategory}
              onClose={() => setEditingCategory(null)}
              serverFn={
                editingCategory.id === 0
                  ? getCreateCategoryFn(type)
                  : getUpdateCategoryFn(type)
              }
            />
          </>
        )}
      </dialog>
    </>
  );
}
