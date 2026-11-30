import { createFileRoute } from "@tanstack/react-router";
import LoginForm from "~/components/auth/loginForm";

export const Route = createFileRoute("/_commonLayout/login")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <>
      <h1>Espace d'administration - Authentification</h1>
      <LoginForm />
    </>
  );
}
