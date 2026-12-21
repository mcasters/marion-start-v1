import React, { Fragment, useEffect, useRef, useState } from "react";
import { useRouter } from "@tanstack/react-router";
import {
  PAGE_LABEL,
  TARGET_GEN_LABEL,
  TARGET_LABEL,
  ZONE_LABEL,
} from "~/constants/admin";
import { colorNameToHex, getLabel } from "~/utils/themeUtils";
import { useAdminContext } from "~/components/admin/context/adminProvider";
import {
  DbTheme,
  OnlyString,
  PAGE_KEYS,
  TARGET_GENERAL_KEYS,
  TARGET_KEYS,
  ZONE_KEYS,
} from "~/utils/type";
import ColorPicker from "~/components/admin/theme/dashboard/colorPicker";
import { createPresetColorFn } from "~/server/server-functions/theme";
import { useAlert } from "~/components/admin/context/alertProvider";
import s from "../adminTheme.module.css";
import { clearContextCache } from "~/utils/clientCache";
import {
  getPresetColorRecord,
  getStructuredTheme,
} from "~/utils/common_Client_Server_Utils";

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
  const presetColorsRecord = getPresetColorRecord(presetColors);
  const structuredTheme = getStructuredTheme(workTheme);
  const [editingDbKey, setEditingDbKey] = useState<
    keyof OnlyString<DbTheme> | null
  >(null);
  const [editingLabel, setEditingLabel] = useState<string>("");

  useEffect(() => {
    if (editingDbKey) dialogRef.current?.showModal();
    else dialogRef.current?.close();
  }, [editingDbKey]);

  const handleCreatePresetColor = async (
    nameColor: string,
    hexColor: string,
  ) => {
    const { message, isError } = await createPresetColorFn({
      data: {
        name: nameColor,
        color: hexColor,
        displayOrder: Object.keys(presetColors).length,
      },
    });
    alert(message, isError);
    clearContextCache();
    await router.invalidate({ sync: true });
    if (!isError && editingDbKey)
      setWorkTheme({
        ...workTheme,
        [editingDbKey]: nameColor,
      } as DbTheme);
  };

  return (
    <>
      <section
        className={`${s.dashboard} ${hasUnsavedChanges ? s.toUpdate : undefined}`}
      >
        <section key={"general"}>
          <h4 className={s.sectionTitle}>{PAGE_LABEL.general}</h4>
          <div className={s.subSection}>
            {TARGET_GENERAL_KEYS.map((targetKey) => {
              const dbKey = `general_${targetKey}` as keyof OnlyString<DbTheme>;
              const color = structuredTheme.general[targetKey];
              return (
                <div key={targetKey} className={s.colorWrapper}>
                  <button
                    className={
                      dbKey === editingDbKey
                        ? `${s.swatch} ${s.open}`
                        : !color.startsWith("#")
                          ? `${s.swatch} ${s.isPresetColor}`
                          : s.swatch
                    }
                    style={{
                      backgroundColor: colorNameToHex(
                        color,
                        presetColorsRecord,
                      ),
                    }}
                    onClick={() => {
                      setEditingDbKey(dbKey);
                      setEditingLabel(getLabel(targetKey));
                    }}
                    title={color}
                  />
                  <p
                    className={s.colorLabel}
                  >{`${TARGET_GEN_LABEL[targetKey]}`}</p>
                </div>
              );
            })}
          </div>
        </section>
        {PAGE_KEYS.map((page) => (
          <section key={page}>
            <h4 className={s.sectionTitle}>{PAGE_LABEL[page]}</h4>
            {ZONE_KEYS.map((zone) => (
              <div key={zone} className={s.subSection}>
                {TARGET_KEYS.map((targetKey, i) => {
                  const dbKey =
                    `${page}_${zone}_${targetKey}` as keyof OnlyString<DbTheme>;
                  const color = structuredTheme[page][zone][targetKey];
                  return (
                    <Fragment key={targetKey}>
                      {i === 0 && (
                        <h5 className={s.subTitle}>{ZONE_LABEL[zone]} :</h5>
                      )}
                      {color !== "" && (
                        <div className={s.colorWrapper}>
                          <button
                            className={
                              dbKey === editingDbKey
                                ? `${s.swatch} ${s.open}`
                                : !color.startsWith("#")
                                  ? `${s.swatch} ${s.isPresetColor}`
                                  : s.swatch
                            }
                            style={{
                              backgroundColor: colorNameToHex(
                                color,
                                presetColorsRecord,
                              ),
                            }}
                            onClick={() => {
                              setEditingDbKey(dbKey);
                              setEditingLabel(getLabel(page, zone, targetKey));
                            }}
                            title={color}
                          />
                          <p
                            className={s.colorLabel}
                          >{`${TARGET_LABEL[targetKey]}`}</p>
                        </div>
                      )}
                    </Fragment>
                  );
                })}
              </div>
            ))}
          </section>
        ))}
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
            presetColorsRecord={presetColorsRecord}
            onColorChange={(color: string) => {
              setWorkTheme({
                ...workTheme,
                [editingDbKey]: color,
              } as DbTheme);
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
