import { Theme } from "~/utils/type";
import { useAdminContext } from "~/components/admin/context/adminProvider";
import { useAlert } from "~/components/admin/context/alertProvider";
import {
  activateThemeFn,
  deleteThemeFn,
} from "~/server/server-functions/theme";
import { useRouter } from "@tanstack/react-router";
import { THEME } from "~/constants/admin";
import { useQueryClient } from "@tanstack/react-query";

export default function SelectTheme() {
  const { workTheme, setWorkTheme, themes } = useAdminContext();
  const alert = useAlert();
  const router = useRouter();
  const queryClient = useQueryClient();

  const handleActivate = async () => {
    const res = await activateThemeFn({ data: { id: workTheme.id } });
    alert(res.message, res.isError);
    await queryClient.invalidateQueries({ queryKey: ["structTheme"] });
    await router.invalidate();
  };

  const handleDelete = async () => {
    const { message, isError } = await deleteThemeFn({
      data: { id: workTheme.id },
    });
    alert(message, isError);
    await queryClient.invalidateQueries({ queryKey: ["structTheme"] });
    await router.invalidate();
  };

  return (
    <>
      <select
        name="name"
        value={workTheme.id}
        onChange={(e) => {
          const selectedTheme = themes.find(
            (t) => t.id === Number(e.target.value),
          ) as Theme;
          setWorkTheme(selectedTheme);
        }}
        autoComplete="true"
        className="inputContainer"
      >
        {themes.map((t: Theme) => (
          <option key={t.id} value={t.id.toString()}>
            {`${t.name} ${t.isActive ? `(ACTIF)` : ""}`}
          </option>
        ))}
      </select>
      <button onClick={handleActivate} className="adminButton">
        Activer
      </button>
      <button
        disabled={workTheme.name === THEME.BASE_THEME_NAME}
        onClick={handleDelete}
        className="adminButton"
      >
        Supprimer
      </button>
    </>
  );
}
