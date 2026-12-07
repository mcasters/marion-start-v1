import { createFileRoute, Outlet } from "@tanstack/react-router";
import s from "~/styles/adminLayout.module.css";
import Footer from "~/components/layout/footer";

export const Route = createFileRoute("/_adminLayout")({
  component: AdminLayout,
});

function AdminLayout() {
  return (
    <>
      <main className={s.main}>
        <Outlet />
      </main>
      <Footer themePage={"other"} />
    </>
  );
}
