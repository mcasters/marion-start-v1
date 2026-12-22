import { Link, rootRouteId, useRouteContext } from "@tanstack/react-router";
import { MENU_2 } from "~/constants/specific/routes";
import s from "~/components/layout/header/nav2/nav2.module.css";
import { KEY_META } from "~/constants/admin";
import LogoIconT from "~/components/icons/logoIconT";
import LogoIconM from "~/components/icons/logoIconM";
import { PageKey } from "~/utils/type";

interface Props {
  fixed: boolean;
  themePage: PageKey;
}

export default function Nav2({ fixed, themePage }: Props) {
  const { metas } = useRouteContext({ from: rootRouteId });
  const owner = metas[KEY_META.OWNER];

  return (
    <nav
      className={`${s.nav} ${fixed ? s.fixed : ""} ${themePage === "home" ? s.isHome : ""}`}
    >
      <ul>
        {MENU_2.map((menuItem) => {
          if (menuItem.TAG === "Home")
            return (
              <li key={menuItem.TAG}>
                <Link
                  to={menuItem.ROUTE}
                  aria-label="Accueil"
                  className={s.logo}
                >
                  {owner?.startsWith("T") && (
                    <LogoIconT width={30} height={30} />
                  )}
                  {owner?.startsWith("M") && (
                    <LogoIconM width={35} height={35} />
                  )}
                </Link>
              </li>
            );
          return (
            <li key={menuItem.TAG}>
              <Link to={menuItem.ROUTE} key={menuItem.TAG}>
                {menuItem.TAG}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
