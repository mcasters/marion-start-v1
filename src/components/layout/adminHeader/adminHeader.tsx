import {
  Link,
  rootRouteId,
  useLocation,
  useRouteContext,
  useRouter,
} from "@tanstack/react-router";
import { useRef } from "react";
import { ADMIN_MENU, ROUTES } from "~/constants/specific/routes";
import s from "./adminHeader.module.css";
import { logoutFn } from "~/server/server-functions/auth";
import { useQueryClient } from "@tanstack/react-query";

type Props = {
  email: string;
  isAdminPath: boolean;
};

export default function AdminHeader({ email, isAdminPath }: Props) {
  const { structTheme } = useRouteContext({
    from: rootRouteId,
  });
  const queryClient = useQueryClient();
  const location = useLocation();
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pathname = location.pathname;

  const handleSubmit = async () => {
    await logoutFn();
    await queryClient.invalidateQueries({ queryKey: ["session"] });
    await router.invalidate();
    await router.navigate({ to: "/" });
  };

  return (
    <header
      className={`${s.adminHeader} ${isAdminPath ? s.isAdminPath : undefined}`}
    >
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        className={s.adminButton}
        style={{ color: structTheme.general.lineColor }}
      >
        ☰
      </button>
      <dialog
        ref={dialogRef}
        onClick={(e) => {
          // clique sur le ::backdrop (qui appartient à <dialog>)
          if (e.target === dialogRef.current) {
            dialogRef.current?.close();
          }
        }}
        className={s.mobileDialog}
      >
        <nav className={s.nav}>
          <div className={s.title}>Administration</div>
          <ul>
            {ADMIN_MENU.map((item) => {
              const isActive = pathname === item.ROUTE;
              return (
                <li key={item.TAG}>
                  <Link
                    to={item.ROUTE}
                    key={item.TAG}
                    onClick={() => dialogRef.current?.close()}
                    className={isActive ? `${s.link} ${s.active}` : `${s.link}`}
                  >
                    {item.TAG}
                  </Link>
                </li>
              );
            })}
            <div className={s.authStatus}>
              <span>*</span>
              <Link
                to={ROUTES.HOME}
                className={!isAdminPath ? `${s.link} ${s.active}` : `${s.link}`}
                onClick={() => dialogRef.current?.close()}
              >
                Site
              </Link>
              <span>*</span>
              <div className={s.deconnexion}>
                <button
                  onClick={handleSubmit}
                  className={`buttonLink ${s.link}`}
                >
                  Déconnexion
                </button>
              </div>
              <p
                className={s.email}
                style={{ color: structTheme.general.lineColor }}
              >
                <small>Signed in as :</small>
                <br />
                <strong>{email}</strong>
              </p>
            </div>
          </ul>
        </nav>
      </dialog>
    </header>
  );
}
