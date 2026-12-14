import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { AdminProvider } from "~/components/admin/context/adminProvider";
import {
  getActiveThemeFn,
  getPresetColorsFn,
  getThemes,
} from "~/server/server-functions/theme";
import * as React from "react";
import { AlertProvider } from "~/components/admin/context/alertProvider";
import { getCurrentSessionFn } from "~/server/server-functions/auth";

export const Route = createFileRoute("/_adminLayout/admin")({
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
  component: RouteComponent,
});

function RouteComponent() {
  const { themes, activeTheme, presetColors } = Route.useLoaderData();

  return (
    <AdminProvider
      defaultWorkTheme={activeTheme}
      themes={themes}
      presetColors={presetColors}
    >
      <AlertProvider>
        <Outlet />
      </AlertProvider>
    </AdminProvider>
  );
}
