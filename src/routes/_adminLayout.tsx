import { createFileRoute, Outlet } from "@tanstack/react-router";
import AdminHeader from "~/components/layout/adminHeader/adminHeader";
import s from "~/components/layout/layout.module.css";
import Footer from "~/components/layout/footer";

export const Route = createFileRoute("/_adminLayout")({
  component: AdminLayout,
});

function AdminLayout() {
  const { session } = Route.useRouteContext();
  return (
    <>
      <AdminHeader email={session?.email ?? ""} />
      <main className={s.main}>
        <Outlet />
      </main>
      <Footer themePage={"other"} />
    </>
  );
}
