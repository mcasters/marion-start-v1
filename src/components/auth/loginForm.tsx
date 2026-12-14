import s from "./authentication.module.css";
import { loginFn } from "~/server/server-functions/auth";
import React, { useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";

export default function LoginForm() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [error, setError] = useState("");
  const [credentials, setCredentials] = useState({ email: "", password: "" });

  const handleSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();
    try {
      const res = await loginFn({ data: credentials });
      if (res.success) {
        await queryClient.invalidateQueries({ queryKey: ["session"] });
        await router.navigate({ to: "/admin" });
      } else setError(res.error);
    } catch (error) {
      setError(String(error));
    }
  };

  return (
    <form onSubmit={handleSubmit} className={s.loginForm}>
      {error !== "" && <p className={s.errorMessage}>{error}</p>}
      <input
        type="email"
        name="email"
        placeholder="Email"
        autoComplete="true"
        value={credentials.email}
        onChange={(e) =>
          setCredentials({ ...credentials, email: e.target.value })
        }
        required
      />
      <input
        type="password"
        name="password"
        placeholder="Password"
        autoComplete="true"
        value={credentials.password}
        onChange={(e) =>
          setCredentials({ ...credentials, password: e.target.value })
        }
        required
      />
      <button type="submit" className="adminButton">
        OK
      </button>
    </form>
  );
}
