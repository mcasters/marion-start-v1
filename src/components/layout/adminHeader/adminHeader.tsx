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
import { logoutFn } from "~/server-functions/auth";

type Props = {
  email: string;
  isAdminPath: boolean;
};

export default function AdminHeader({ email, isAdminPath }: Props) {
  const { structTheme } = useRouteContext({
    from: rootRouteId,
  });
  const location = useLocation();
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pathname = location.pathname;

  const handleSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();
    const res = await logoutFn();
    if (res.success) {
      await router.navigate({ to: "/" });
      await router.invalidate();
    }
  };

  return (
    <header
      className={`${s.adminHeader} ${isAdminPath ? s.isAdminPath : undefined}`}
    >
      <div className={s.adminButton}>
        <span>Connecté</span>
        <button type="button" onClick={() => dialogRef.current?.showModal()}>
          ☰
        </button>
      </div>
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
              <span className={`${s.onlyMobile}`}>*</span>
              <Link
                to={ROUTES.HOME}
                className={!isAdminPath ? `${s.link} ${s.active}` : `${s.link}`}
                onClick={() => dialogRef.current?.close()}
              >
                Site
              </Link>
              <span className={`${s.onlyMobile}`}>*</span>
              <form onSubmit={handleSubmit} className={s.deconnexion}>
                <button type="submit" className={`buttonLink ${s.link}`}>
                  Déconnexion
                </button>
              </form>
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
