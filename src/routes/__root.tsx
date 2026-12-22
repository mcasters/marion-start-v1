import React, { lazy, Suspense } from "react";
import {
  createRootRouteWithContext,
  HeadContent,
  Outlet,
  Scripts,
  useLocation,
} from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import { DefaultCatchBoundary } from "~/components/DefaultCatchBoundary";
import { NotFound } from "~/components/NotFound";
import appCss from "~/styles/app.css?url";
import { ROUTES } from "~/constants/specific/routes";
import { getCssVars } from "~/utils/themeUtils";
import s from "~/styles/layout.module.css";
import ebGaramondWoff2 from "@fontsource-variable/eb-garamond/files/eb-garamond-latin-wght-normal.woff2?url";
import cormorantScWoff2 from "@fontsource/cormorant-sc/files/cormorant-sc-latin-400-normal.woff2?url";
import { getContextCache } from "~/utils/clientCache";
import { RouterContext } from "~/router";
import Footer from "~/components/layout/footer";

const AdminHeader = lazy(
  () => import("~/components/layout/adminHeader/adminHeader"),
);

export const Route = createRootRouteWithContext<RouterContext>()({
  beforeLoad: async ({ context }) => {
    const contextData = await getContextCache();
    context._ssrStore.contextData = contextData;
    return {
      metas: contextData.metas,
      session: contextData.session,
      structTheme: contextData.structTheme,
    };
  },
  head: () => ({
    meta: [
      {
        charSet: "utf-8",
      },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1",
      },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      {
        rel: "preload",
        href: ebGaramondWoff2,
        as: "font",
        type: "font/woff2",
        crossOrigin: "anonymous",
      },
      {
        rel: "preload",
        href: cormorantScWoff2,
        as: "font",
        type: "font/woff2",
        crossOrigin: "anonymous",
      },
      { rel: "icon", href: "/favicon.ico" },
      {
        rel: "icon",
        type: "image/svg+xml",
        href: "/icon.svg",
      },
      {
        rel: "apple-touch-icon",
        sizes: "180x180",
        href: "/apple-touch-icon.png",
      },
      {
        rel: "icon",
        type: "image/png",
        sizes: "192x192",
        href: "/logo-192.png",
      },
      {
        rel: "icon",
        type: "image/png",
        sizes: "512x512",
        href: "/logo-512.png",
      },
      { rel: "manifest", href: "/site.webmanifest" },
    ],
  }),
  errorComponent: DefaultCatchBoundary,
  notFoundComponent: () => <NotFound />,
  component: RootComponent,
});

function RootComponent() {
  const { session, structTheme } = Route.useRouteContext();
  const location = useLocation();
  const path = location.pathname;
  const isHome = path === ROUTES.HOME;
  const isWork =
    path.startsWith(ROUTES.PAINTING) ||
    path.startsWith(ROUTES.SCULPTURE) ||
    path.startsWith(ROUTES.DRAWING);
  const isAdminPath = path.startsWith(ROUTES.ADMIN);
  const page = isHome ? "home" : isWork ? "work" : "other";

  return (
    <html lang="fr" style={getCssVars(structTheme, page)}>
      <head>
        <HeadContent />
      </head>
      <body>
        <div className={`${s.line} line`}></div>
        {session && session.email && (
          <Suspense fallback={null}>
            <AdminHeader email={session.email} isAdminPath={isAdminPath} />
          </Suspense>
        )}
        <Outlet />
        <Footer />
        <TanStackRouterDevtools position="bottom-right" />
        <Scripts />
      </body>
    </html>
  );
}
