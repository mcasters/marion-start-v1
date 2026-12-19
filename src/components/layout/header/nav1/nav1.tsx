import { MENU_1_ITEMS } from "~/constants/specific/routes";
import s from "~/components/layout/header/nav1/nav1.module.css";
import { getDarkerColor } from "~/utils/themeUtils";
import { getHomeLayout } from "~/utils/commonUtils";
import { HomeLayout } from "~/utils/type";
import {
  Link,
  rootRouteId,
  useLocation,
  useRouteContext,
} from "@tanstack/react-router";

type Props = {
  fixed: boolean;
  themePage: "work" | "home" | "other";
};

export default function Nav1({ fixed, themePage }: Props) {
  const { metas, structTheme } = useRouteContext({ from: rootRouteId });
  const location = useLocation();
  const isPlainHomeLayout = getHomeLayout(metas) === HomeLayout.PLAIN;

  return (
    <nav
      className={fixed ? `${s.nav} nav1 ${s.fixed}` : `${s.nav} nav1`}
      style={{
        backgroundColor: fixed
          ? structTheme[themePage].menu1.background
          : undefined,
        borderBottomColor: fixed
          ? getDarkerColor(structTheme[themePage].menu1.background, -10)
          : undefined,
      }}
    >
      <div className={s.parent}>
        <ul
          className={s.ul}
          style={{
            borderBottomColor: fixed
              ? undefined
              : getDarkerColor(structTheme[themePage].menu1.background, -20),
          }}
        >
          {MENU_1_ITEMS.map((item) => {
            return (
              <li key={item.TAG}>
                <Link
                  to={item.ROUTE}
                  className={
                    item.ROUTE === location.pathname ? "active" : undefined
                  }
                >
                  {item.TAG}
                </Link>
              </li>
            );
          })}
        </ul>
        {themePage === "home" && !isPlainHomeLayout && (
          <div className={s.shadow} />
        )}
      </div>
    </nav>
  );
}
