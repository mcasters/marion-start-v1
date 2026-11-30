import { ADMIN_MENU } from "~/constants/specific/routes";
import s from "~/components/layout/adminHeader/adminHeader.module.css";
import { Link, useLocation } from "@tanstack/react-router";

export default function AdminHeader() {
  const location = useLocation();
  const pathname = location.pathname;

  return (
    <header>
      <nav className={s.nav}>
        <span>Administration</span>
        <ul>
          {ADMIN_MENU.map((item) => {
            const isActive = pathname === item.ROUTE;

            return (
              <li key={item.TAG}>
                <Link
                  to={item.ROUTE}
                  key={item.TAG}
                  className={isActive ? `${s.link} ${s.active}` : `${s.link}`}
                >
                  {item.TAG}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
