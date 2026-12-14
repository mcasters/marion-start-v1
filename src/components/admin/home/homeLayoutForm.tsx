import React, { useState } from "react";
import s from "~/components/admin/admin.module.css";
import { getHomeLayout } from "~/utils/commonUtils";
import { KEY_META } from "~/constants/admin";
import { updateMetaFn } from "~/server/server-functions/meta";
import { useAlert } from "~/components/admin/context/alertProvider";
import {
  rootRouteId,
  useRouteContext,
  useRouter,
} from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";

export function HomeLayoutForm() {
  const { metas } = useRouteContext({ from: rootRouteId });
  const alert = useAlert();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [value, setValue] = useState<string>(getHomeLayout(metas).toString());

  const handleChange = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    const value = e.currentTarget.value;
    setValue(value);
    const res = await updateMetaFn({
      data: { key: KEY_META.HOME_LAYOUT, text: value },
    });
    alert(res.message, res.isError);
    await router.invalidate();
    await queryClient.invalidateQueries({ queryKey: ["metas"] });
  };

  return (
    <form className={s.layoutForm}>
      <button
        onClick={handleChange}
        className={
          value === "1"
            ? `${s.buttonLayoutSelected} ${s.buttonLayout}`
            : s.buttonLayout
        }
        value="1"
      >
        <img
          src="/assets/home-nav-layout.png"
          alt=""
          width={200}
          height={130}
        />
        <span>
          <strong>{`Texte séparé :`}</strong>
          <br />
          {`Le titre du site, les menus, et l'introduction sont situés au dessus de l'image.`}
        </span>
      </button>
      <button
        onClick={handleChange}
        className={
          value === "0"
            ? `${s.buttonLayoutSelected} ${s.buttonLayout}`
            : s.buttonLayout
        }
        value="0"
      >
        <img
          src="/assets/home-plain-layout.png"
          alt=""
          width={200}
          height={130}
        />
        <span>
          <strong>{`Texte intégré :`}</strong>
          <br />
          {`Le titre du site, les menus, et l'introduction sont situés sur l'image qui prend tout l'écran. Leur couleur doit alors être accordée avec l'image pour qu'ils restent lisibles : Mettre une seule image est sans doute plus simple.`}
        </span>
      </button>
    </form>
  );
}
