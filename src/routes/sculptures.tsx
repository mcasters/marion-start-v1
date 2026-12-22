import { createFileRoute, Outlet } from "@tanstack/react-router";
import Header from "~/components/layout/header/header";
import s from "~/styles/layout.module.css";

export const Route = createFileRoute("/sculptures")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <>
      <Header themePage={"work"} />
      <main className={s.main}>
        <Outlet />
      </main>
    </>
  );
}
