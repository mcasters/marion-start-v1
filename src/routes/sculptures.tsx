import { createFileRoute, Outlet } from "@tanstack/react-router";
import CommonHeader from "~/components/layout/header/commonHeader";
import s from "~/styles/layout.module.css";

export const Route = createFileRoute("/sculptures")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <>
      <CommonHeader themePage={"work"} />
      <main className={s.main}>
        <Outlet />
      </main>
    </>
  );
}
