import { useRouter } from "@tanstack/react-router";
import DragList from "~/components/admin/common/dragList/dragList";
import { DbPresetColor, DragListElement } from "~/utils/type";
import { useAdminContext } from "~/components/admin/context/adminProvider";
import { useAlert } from "~/components/admin/context/alertProvider";
import {
  deletePresetColorFn,
  updatePresetColorFn,
  updatePresetColorsOrderFn,
} from "~/server/server-functions/theme";
import s from "~/components/admin/theme/adminTheme.module.css";
import React, { useEffect, useRef, useState } from "react";
import PresetColorPicker from "~/components/admin/theme/dashboard/presetColor/presetColorPicker";
import { BASE_PRESET_COLOR } from "~/constants/specific";
import DeleteIcon from "~/components/icons/deleteIcon";
import { clearContextCache } from "~/utils/clientCache";

export default function PresetColorDashboard() {
  const { themes, presetColors } = useAdminContext();
  const alert = useAlert();
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [editingPresetColor, setEditingPresetColor] =
    useState<DbPresetColor | null>(null);

  useEffect(() => {
    if (editingPresetColor) dialogRef.current?.showModal();
    else dialogRef.current?.close();
  }, [editingPresetColor]);

  const presetColorCountUse = (presetColor: DbPresetColor): number => {
    let count = 0;
    themes.forEach((theme) => {
      Object.entries(theme).forEach(([key, value]) => {
        if (key.includes("_") && value === presetColor.name) {
          count += 1;
        }
      });
    });
    return count;
  };

  const handleChangeOrder = async (map: Map<number, number>) => {
    const { message, isError } = await updatePresetColorsOrderFn({ data: map });
    alert(message, isError);
    clearContextCache();
    await router.invalidate();
  };

  const handleDelete = async (presetColorId: number) => {
    if (confirm("Sûr de vouloir supprimé ?")) {
      const { message, isError } = await deletePresetColorFn({
        data: { id: presetColorId },
      });
      alert(message, isError);
      if (!isError) {
        clearContextCache();
        await router.invalidate();
      }
    }
  };

  const handleUpdate = async (color: string) => {
    const updatedPresetColor: DbPresetColor = {
      ...editingPresetColor,
      color,
    } as DbPresetColor;
    const { message, isError } = await updatePresetColorFn({
      data: updatedPresetColor,
    });
    alert(message, isError);
    if (!isError) {
      clearContextCache();
      await router.invalidate();
    }
    dialogRef.current?.close();
  };

  return (
    <>
      <section className={s.presetColorDashboard}>
        <DragList
          list={presetColors.map(
            (p) =>
              ({
                id: p.id,
                element: (
                  <div className={s.presetColorWrapper}>
                    <p className={s.presetColorLabel}>{p.name}</p>
                    <button
                      className={`${s.swatch} ${s.presetColorSwatch}`}
                      style={{
                        backgroundColor: p.color,
                      }}
                      onClick={() => setEditingPresetColor(p)}
                    />
                    <button
                      className="iconButton"
                      onClick={() => handleDelete(p.id)}
                      disabled={p.name === BASE_PRESET_COLOR.name}
                    >
                      <DeleteIcon />
                    </button>
                    <div className={s.info}>
                      {presetColorCountUse(p)} utilisation(s)
                    </div>
                  </div>
                ),
                order: p.displayOrder,
              }) as DragListElement,
          )}
          onChangeOrder={handleChangeOrder}
        />
      </section>
      <dialog
        ref={dialogRef}
        className={`${s.presetColorPicker} dialog`}
        onClick={(e) => {
          if (e.target === dialogRef.current) {
            setEditingPresetColor(null);
          }
        }}
      >
        <h2
          style={{ fontSize: "var(--font-size-title4)" }}
        >{`Modification de "${editingPresetColor?.name}"`}</h2>
        {editingPresetColor && (
          <PresetColorPicker
            presetColor={editingPresetColor}
            onUpdate={handleUpdate}
            onCancel={() => setEditingPresetColor(null)}
          />
        )}
      </dialog>
    </>
  );
}
