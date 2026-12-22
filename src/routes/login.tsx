import { createFileRoute } from "@tanstack/react-router";
import s from "~/styles/layout.module.css";
import CommonHeader from "~/components/layout/header/commonHeader";
import LoginForm from "~/components/auth/loginForm";

export const Route = createFileRoute("/login")({
  component: CommonLayout,
});

function CommonLayout() {
  return (
    <>
      <CommonHeader themePage={"other"} />
      <main className={s.main}>
        <h1>Authentification</h1>
        <LoginForm />
      </main>
    </>
  );
}
