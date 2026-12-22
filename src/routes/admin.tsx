import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import s from "~/styles/layout.module.css";
import { AdminProvider } from "~/components/admin/context/adminProvider";
import { AlertProvider } from "~/components/admin/context/alertProvider";
import * as React from "react";
import { getCurrentSessionFn } from "~/server/server-functions/auth";
import {
  getActiveThemeFn,
  getPresetColorsFn,
  getThemes,
} from "~/server/server-functions/theme";

export const Route = createFileRoute("/admin")({
  beforeLoad: async () => {
    return { session: await getCurrentSessionFn() };
  },
  loader: async ({ context }) => {
    if (!context.session)
      throw redirect({
        to: "/login",
      });
    const themes = await getThemes();
    const activeTheme =
      themes.find((t) => t.isActive) || (await getActiveThemeFn());
    const presetColors = await getPresetColorsFn();
    return { themes, activeTheme, presetColors };
  },
  ssr: false,
  component: CommonLayout,
});

function CommonLayout() {
  const { themes, activeTheme, presetColors } = Route.useLoaderData();

  return (
    <AdminProvider
      defaultWorkTheme={activeTheme}
      themes={themes}
      presetColors={presetColors}
    >
      <AlertProvider>
        <main className={s.main}>
          <Outlet />
        </main>
      </AlertProvider>
    </AdminProvider>
  );
}
