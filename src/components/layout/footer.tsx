import s from "~/styles/layout.module.css";
import { ROUTES } from "~/constants/specific/routes";
import { KEY_META } from "~/constants/admin";
import { Link, rootRouteId, useRouteContext } from "@tanstack/react-router";
import { PageKey } from "~/utils/type";

type Props = {
  themePage: PageKey;
};

export default function Footer({ themePage }: Props) {
  const { metas, structTheme, session } = useRouteContext({
    from: rootRouteId,
  });
  return (
    <footer className={s.footer}>
      <p>{metas[KEY_META.FOOTER]}</p>
      {!session?.email && (
        <Link
          to={ROUTES.LOGIN}
          style={{ color: structTheme[themePage].footer.link }}
        >
          Admin
        </Link>
      )}
    </footer>
  );
}
