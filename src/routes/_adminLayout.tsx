import { createFileRoute, Outlet } from "@tanstack/react-router";
import AdminHeader from "~/components/layout/adminHeader/adminHeader";
import s from "~/components/layout/layout.module.css";
import Footer from "~/components/layout/footer";
import { getHomeTextFn } from "~/server-functions/content";

export const Route = createFileRoute("/_adminLayout")({
  loader: async () => await getHomeTextFn(),
  component: AdminLayout,
});

function AdminLayout() {
  return (
    <>
      <AdminHeader />
      <main className={s.main}>
        <Outlet />
      </main>
      <Footer themePage={"other"} />
    </>
  );
}
