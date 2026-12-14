import { useState } from "react";
import { createThemeFn, updateThemeFn } from "~/server/server-functions/theme";
import { useAdminContext } from "~/components/admin/context/adminProvider";
import { useAlert } from "~/components/admin/context/alertProvider";
import { useRouter } from "@tanstack/react-router";
import s from "./adminTheme.module.css";
import themeStyle from "~/components/admin/theme/adminTheme.module.css";
import { THEME } from "~/constants/admin";
import { useQueryClient } from "@tanstack/react-query";

export default function ManageTheme() {
  const { workTheme, setWorkTheme, hasUnsavedChanges, cancelChanges } =
    useAdminContext();
  const alert = useAlert();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [themeName, setThemeName] = useState<string>("");

  const handleAdd = async () => {
    if (themeName === "") alert("Le nom du nouveau thème est manquant", true);
    else {
      const { theme, message, isError } = await createThemeFn({
        data: {
          ...workTheme,
          name: themeName,
          isActive: false,
        },
      });
      alert(message, isError);
      if (theme) {
        await router.invalidate();
        await queryClient.invalidateQueries({ queryKey: ["structTheme"] });
        setWorkTheme(theme);
        setThemeName("");
      }
    }
  };

  const handleUpdate = async () => {
    const { message, isError } = await updateThemeFn({ data: workTheme });
    alert(message, isError);
    await queryClient.invalidateQueries({ queryKey: ["structTheme"] });
    await router.invalidate();
  };

  return (
    <div className={themeStyle.actionBar}>
      <div className={`${s.addInputButton}`}>
        <input
          name="newTheme"
          required
          placeholder="Nom du nouveau thème"
          type="text"
          value={themeName}
          onChange={(e) => {
            setThemeName(e.target.value);
          }}
        />
        <button onClick={handleAdd} className="adminButton">
          Sauvegarder en nouveau thème
        </button>
      </div>
      <button
        onClick={handleUpdate}
        className="adminButton"
        disabled={
          workTheme.name === THEME.BASE_THEME_NAME || !hasUnsavedChanges
        }
      >
        {`Sauvegarder le thème "${workTheme.name}"`}
      </button>
      <button
        onClick={() => {
          cancelChanges();
        }}
        className="adminButton"
        disabled={!hasUnsavedChanges}
      >
        Annuler les changements
      </button>
    </div>
  );
}
