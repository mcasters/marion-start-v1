import { DbTheme } from "~/utils/type";
import { useAdminContext } from "~/components/admin/context/adminProvider";
import { useAlert } from "~/components/admin/context/alertProvider";
import {
  activateThemeFn,
  deleteThemeFn,
} from "~/server/server-functions/theme";
import { useRouter } from "@tanstack/react-router";
import { THEME } from "~/constants/admin";
import { clearContextCache } from "~/utils/clientCache";

export default function SelectTheme() {
  const { workTheme, setWorkTheme, themes } = useAdminContext();
  const alert = useAlert();
  const router = useRouter();

  const handleActivate = async () => {
    const res = await activateThemeFn({ data: { id: workTheme.id } });
    alert(res.message, res.isError);
    clearContextCache();
    await router.invalidate();
  };

  const handleDelete = async () => {
    const { message, isError } = await deleteThemeFn({
      data: { id: workTheme.id },
    });
    alert(message, isError);
    clearContextCache();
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
          ) as DbTheme;
          setWorkTheme(selectedTheme);
        }}
        autoComplete="true"
      >
        {themes.map((t: DbTheme) => (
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
