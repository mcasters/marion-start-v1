import s from "~/styles/layout.module.css";
import { ROUTES } from "~/constants/specific/routes";
import { KEY_META } from "~/constants/admin";
import { Link, rootRouteId, useRouteContext } from "@tanstack/react-router";

export default function Footer() {
  const { metas, session } = useRouteContext({
    from: rootRouteId,
  });
  return (
    <footer className={s.footer}>
      <p>{metas[KEY_META.FOOTER]}</p>
      {!session?.email && <Link to={ROUTES.LOGIN}>Admin</Link>}
    </footer>
  );
}
