import React, { useState } from "react";
import s from "~/components/admin/admin.module.css";
import { getWorkLayout } from "~/utils/commonUtils";
import { TYPE } from "~/db/schema";
import {
  rootRouteId,
  useRouteContext,
  useRouter,
} from "@tanstack/react-router";
import { updateMetaFn } from "~/server-functions/meta";
import { useAlert } from "~/components/admin/context/alertProvider";
import { MESSAGE } from "~/constants/admin";

type Props = {
  type: TYPE.PAINTING | TYPE.SCULPTURE | TYPE.DRAWING;
};

export default function WorkLayoutForm({ type }: Props) {
  const { metas } = useRouteContext({ from: rootRouteId });
  const alert = useAlert();
  const router = useRouter();
  const [itemLayout, itemDarkBackground] = getWorkLayout(metas, type);
  const [layout, setLayout] = useState<string>(itemLayout.toString());
  const [darkBackground, setDarkBackground] = useState<boolean>(
    itemDarkBackground === 1,
  );

  const action = async () => {
    const res = await updateMetaFn({
      data: {
        key:
          type === TYPE.PAINTING
            ? "paintingLayout"
            : type === TYPE.SCULPTURE
              ? "sculptureLayout"
              : "drawingLayout",
        text: "",
        layout: layout,
        darkBackground: darkBackground ? "1" : "0",
      },
    });
    alert(res.message, res.isError);
    await router.invalidate();
  };

  return (
    <form action={action} className={s.layoutForm}>
      {(type === TYPE.PAINTING || type === TYPE.DRAWING) && (
        <>
          <p className={s.layoutLabel}>
            <button
              onClick={() => setLayout("0")}
              className={
                layout === "0"
                  ? `${s.buttonLayoutSelected} ${s.buttonLayout}`
                  : s.buttonLayout
              }
            >
              <img
                src="/assets/mono-layout.png"
                alt=""
                width={200}
                height={130}
              />
            </button>
            <span>
              <strong>{MESSAGE.layout_mono_title}</strong>
              <br />
              {MESSAGE.layout_mono}
            </span>
          </p>
          <p className={s.layoutLabel}>
            <button
              onClick={() => setLayout("1")}
              className={
                layout === "1"
                  ? `${s.buttonLayoutSelected} ${s.buttonLayout}`
                  : s.buttonLayout
              }
            >
              <img
                src="/assets/double-layout.png"
                alt=""
                width={200}
                height={130}
              />
            </button>
            <span>
              <strong>{MESSAGE.layout_twoImages_title}</strong>
              <br />
              {MESSAGE.layout_twoImages}
            </span>
          </p>
        </>
      )}
      {type === TYPE.SCULPTURE && (
        <p className={s.layoutLabel}>
          <button
            onClick={() => setLayout("3")}
            className={
              layout === "3"
                ? `${s.buttonLayoutSelected} ${s.buttonLayout}`
                : s.buttonLayout
            }
          >
            <img
              src="/assets/sculpture-layout.png"
              alt=""
              width={200}
              height={130}
            />
          </button>
          <span>
            <strong>{MESSAGE.layout_sculpture_title}</strong>
            <br />
            {MESSAGE.layout_sculpture}
          </span>
        </p>
      )}
      <p className={s.layoutLabel}>
        <button
          onClick={() => setLayout("2")}
          className={
            layout === "2"
              ? `${s.buttonLayoutSelected} ${s.buttonLayout}`
              : s.buttonLayout
          }
        >
          <img
            src="/assets/gallery-layout.png"
            alt=""
            width={200}
            height={130}
          />
        </button>
        <span>
          <strong>{MESSAGE.layout_gallery_title}</strong>
          <br />
          {MESSAGE.layout_gallery}
        </span>
      </p>
      <br />
      <br />
      <p className={s.layoutLabel}>
        <button
          onClick={() => setDarkBackground(!darkBackground)}
          className={
            darkBackground
              ? `${s.buttonLayoutSelected} ${s.buttonDarkBackground}`
              : `${s.buttonDarkBackground}`
          }
        />
        <strong>Zone plus foncée derrière les œuvres</strong>
      </p>
    </form>
  );
}
