import { createFileRoute, Outlet } from "@tanstack/react-router";
import s from "~/styles/layout.module.css";
import Footer from "~/components/layout/footer";
import CommonHeader from "~/components/layout/header/commonHeader";

export const Route = createFileRoute("/_commonLayout")({
  component: CommonLayout,
});

function CommonLayout() {
  return (
    <>
      <CommonHeader themePage={"other"} />
      <main className={s.main}>
        <Outlet />
      </main>
      <Footer themePage={"other"} />
    </>
  );
}
