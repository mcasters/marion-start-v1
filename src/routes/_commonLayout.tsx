import { createFileRoute, Outlet } from "@tanstack/react-router";
import s from "~/components/layout/layout.module.css";
import Footer from "~/components/layout/footer";
import CommonHeader from "~/components/layout/header/commonHeader";
import { getHomeTextFn } from "~/server-functions/content";

export const Route = createFileRoute("/_commonLayout")({
  loader: async () => await getHomeTextFn(),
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
