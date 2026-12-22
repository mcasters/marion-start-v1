import { MENU_1_ITEMS } from "~/constants/specific/routes";
import s from "~/components/layout/header/nav1/nav1.module.css";
import { HomeLayout, PageKey } from "~/utils/type";
import {
  Link,
  rootRouteId,
  useLocation,
  useRouteContext,
} from "@tanstack/react-router";
import { getHomeLayout } from "~/utils/indexUtils";

type Props = {
  fixed: boolean;
  themePage: PageKey;
};

export default function Nav1({ fixed, themePage }: Props) {
  const { metas } = useRouteContext({ from: rootRouteId });
  const location = useLocation();
  const isPlainHome = getHomeLayout(metas) === HomeLayout.PLAIN;

  return (
    <nav
      className={`${s.nav} ${fixed ? s.fixed : ""} ${themePage === "home" && !isPlainHome ? s.shadow : ""}`}
    >
      <ul>
        {MENU_1_ITEMS.map((item) => {
          return (
            <li key={item.TAG}>
              <Link
                to={item.ROUTE}
                className={
                  location.pathname.startsWith(item.ROUTE)
                    ? s.active
                    : undefined
                }
              >
                {item.TAG}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
