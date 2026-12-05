import {
  THEME_GEN_TARGET_LABEL,
  THEME_LABEL,
  THEME_PAGE_LABEL,
  THEME_TARGET_LABEL,
} from "~/constants/admin";
import { getStructuredTheme } from "~/utils/themeUtils";
import { useAdminContext } from "~/components/admin/context/adminProvider";
import React, { Fragment, useEffect, useRef, useState } from "react";
import {
  OnlyString,
  StructTheme,
  Theme,
  ThemeGenTarget,
  ThemePage,
  ThemeTarget,
} from "~/utils/type";
import ColorSwatch from "~/components/admin/theme/dashboard/colorSwatch";
import ColorPicker from "~/components/admin/theme/dashboard/colorPicker";
import { createPresetColorFn } from "~/server-functions/theme";
import { useAlert } from "~/components/admin/context/alertProvider";
import s from "../adminTheme.module.css";
import { useRouter } from "@tanstack/react-router";

export default function Dashboard() {
  const {
    workTheme,
    setWorkTheme,
    presetColors,
    hasUnsavedChanges,
    cancelChanges,
  } = useAdminContext();
  const alert = useAlert();
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const structuredTheme = getStructuredTheme(workTheme);
  const [editingDbKey, setEditingDbKey] = useState<
    keyof OnlyString<Theme> | null
  >(null); // Hex or presetColor name
  const [editingLabel, setEditingLabel] = useState<string>("");

  useEffect(() => {
    if (editingDbKey) dialogRef.current?.showModal();
    else dialogRef.current?.close();
  }, [editingDbKey]);

  const handleCreatePresetColor = async (
    nameColor: string,
    hexColor: string,
  ) => {
    if (editingDbKey) {
      const res = await createPresetColorFn({
        data: {
          name: nameColor,
          color: hexColor,
          displayOrder: presetColors.length,
        },
      });
      alert(res.message, res.isError);
      await router.invalidate();
    }
  };

  return (
    <>
      <section
        className={`${s.dashboard} ${hasUnsavedChanges ? s.toUpdate : undefined}`}
      >
        {Object.entries(structuredTheme).map(([key, value]) => {
          if (key === "general") {
            return (
              <section key={key}>
                <h4 className={s.sectionTitle}>{THEME_LABEL.general}</h4>
                <div className={s.subSection}>
                  {Object.entries(value).map(([targetKey, value]) => {
                    const dbKey =
                      `${key}_${targetKey}` as keyof OnlyString<Theme>;
                    const label = `${THEME_LABEL[key as keyof StructTheme]} | ${THEME_GEN_TARGET_LABEL[targetKey as keyof ThemeGenTarget]}`;
                    return value !== "" ? (
                      <ColorSwatch
                        key={dbKey}
                        dbKey={dbKey}
                        targetLabel={`${THEME_GEN_TARGET_LABEL[targetKey as keyof ThemeGenTarget]}`}
                        onClick={() => {
                          setEditingDbKey(dbKey);
                          setEditingLabel(label);
                        }}
                        isOpen={dbKey === editingDbKey}
                      />
                    ) : undefined;
                  })}
                </div>
              </section>
            );
          } else
            return (
              <section key={key}>
                <h4 className={s.sectionTitle}>
                  {THEME_LABEL[key as keyof StructTheme]}
                </h4>
                {Object.entries(value).map(([pageKey, pageValue]) => (
                  <div key={pageKey} className={s.subSection}>
                    {Object.entries(pageValue).map(
                      ([targetKey, targetValue], i) => {
                        const dbKey =
                          `${key}_${pageKey}_${targetKey}` as keyof OnlyString<Theme>;
                        const label = `${THEME_LABEL[key as keyof StructTheme]} | ${THEME_PAGE_LABEL[pageKey as keyof ThemePage]} | ${THEME_TARGET_LABEL[targetKey as keyof ThemeTarget]}`;
                        return (
                          <Fragment key={targetKey}>
                            {i === 0 && (
                              <h5 className={s.subTitle}>
                                {THEME_PAGE_LABEL[pageKey as keyof ThemePage]} :
                              </h5>
                            )}
                            {targetValue !== "" && (
                              <ColorSwatch
                                dbKey={dbKey}
                                targetLabel={`${THEME_TARGET_LABEL[targetKey as keyof ThemeTarget]}`}
                                onClick={() => {
                                  setEditingDbKey(dbKey);
                                  setEditingLabel(label);
                                }}
                                isOpen={dbKey === editingDbKey}
                              />
                            )}
                          </Fragment>
                        );
                      },
                    )}
                  </div>
                ))}
              </section>
            );
        })}
      </section>
      <dialog
        ref={dialogRef}
        className={`${s.dialog} dialog`}
        onClick={(e) => {
          // clique sur le ::backdrop (qui appartient à <dialog>)
          if (e.target === dialogRef.current) {
            setEditingDbKey(null);
          }
        }}
      >
        <h2 style={{ fontSize: "var(--font-size-title4)" }}>{editingLabel}</h2>
        {editingDbKey && (
          <ColorPicker
            color={workTheme[editingDbKey]}
            onColorChange={(color: string) => {
              setWorkTheme({
                ...workTheme,
                [editingDbKey]: color,
              } as Theme);
            }}
            onCreatePresetColor={handleCreatePresetColor}
            onValidate={() => setEditingDbKey(null)}
            onCancel={() => {
              cancelChanges();
              setEditingDbKey(null);
            }}
          />
        )}
      </dialog>
    </>
  );
}
