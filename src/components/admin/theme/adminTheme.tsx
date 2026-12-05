import s from "~/components/admin/admin.module.css";
import SelectTheme from "~/components/admin/theme/selectTheme";
import PresetColorDashboard from "~/components/admin/theme/dashboard/presetColor/presetColorDashboard";
import ManageTheme from "~/components/admin/theme/manageTheme";
import Dashboard from "~/components/admin/theme/dashboard/dashboard";

export default function AdminTheme() {
  return (
    <>
      <h3 className={s.title3}>Thèmes :</h3>
      <SelectTheme />
      <div className="smallSeparate" />
      <h3 className={s.title3}>Détail du thème sélectionné :</h3>
      <Dashboard />
      <ManageTheme />
      <div className="smallSeparate" />
      <h3 className={s.title3}>Couleurs mémorisées</h3>
      <PresetColorDashboard />
    </>
  );
}
