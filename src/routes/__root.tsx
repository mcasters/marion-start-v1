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
import { HomeLayout } from "~/utils/type";
import { getHomeLayout } from "~/utils/commonUtils";
import { ROUTES } from "~/constants/specific/routes";
import { hexToRgb } from "~/utils/themeUtils";
import s from "~/styles/layout.module.css";
import ebGaramondWoff2 from "@fontsource-variable/eb-garamond/files/eb-garamond-latin-wght-normal.woff2?url";
import cormorantScWoff2 from "@fontsource/cormorant-sc/files/cormorant-sc-latin-400-normal.woff2?url";
import { lazy, Suspense } from "react";
import { QueryClient } from "@tanstack/react-query";
import {
  metasQueryOptions,
  sessionQueryOptions,
  themeQueryOptions,
} from "~/utils/rootQueries";

const AdminHeader = lazy(
  () => import("~/components/layout/adminHeader/adminHeader"),
);

interface Context {
  queryClient: QueryClient;
}

export const Route = createRootRouteWithContext<Context>()({
  // context
  beforeLoad: async ({ context }) => {
    const [metas, session, structTheme] = await Promise.all([
      context.queryClient.query(metasQueryOptions),
      context.queryClient.query(sessionQueryOptions),
      context.queryClient.query(themeQueryOptions),
    ]);

    return {
      metas,
      session,
      structTheme,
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
  const { metas, session, structTheme } = Route.useRouteContext();
  const location = useLocation();
  const path = location.pathname;
  const isPlainHomeLayout = getHomeLayout(metas) === HomeLayout.PLAIN;
  const isHome = path === ROUTES.HOME;
  const isWork =
    path.startsWith(ROUTES.PAINTING) ||
    path.startsWith(ROUTES.SCULPTURE) ||
    path.startsWith(ROUTES.DRAWING);
  const isAdminPath = path.startsWith(ROUTES.ADMIN);
  const page = isHome ? "home" : isWork ? "work" : "other";
  const gradientRgbObject = hexToRgb(structTheme.home.menu1.background);
  const gradientRgb = `${gradientRgbObject?.r},${gradientRgbObject?.g},${gradientRgbObject?.b}`;

  return (
    <html lang="fr">
      <head>
        <HeadContent />
      </head>
      <body>
        <div
          className={s.wrapper}
          style={{
            backgroundColor: structTheme[page].main.background,
            color: structTheme[page].main.text,
          }}
        >
          <div
            className={s.line}
            style={{ backgroundColor: structTheme.general.lineColor }}
          ></div>
          {isHome && !isPlainHomeLayout && (
            <div
              className={s.gradient}
              style={{
                background: `
          linear-gradient(
            to top,
            rgba(${gradientRgb}, 0) 0%,
            rgba(${gradientRgb}, 0.013) 8.1%,
            rgba(${gradientRgb}, 0.049) 15.5%,
            rgba(${gradientRgb}, 0.104) 22.5%,
            rgba(${gradientRgb}, 0.175) 29%,
            rgba(${gradientRgb}, 0.259) 35.3%,
            rgba(${gradientRgb}, 0.352) 41.2%,
            rgba(${gradientRgb}, 0.45) 47.1%,
            rgba(${gradientRgb}, 0.55) 52.9%,
            rgba(${gradientRgb}, 0.648) 58.8%,
            rgba(${gradientRgb}, 0.741) 64.7%,
            rgba(${gradientRgb}, 0.825) 71%,
            rgba(${gradientRgb}, 0.896) 77.5%,
            rgba(${gradientRgb}, 0.951) 84.5%,
            rgba(${gradientRgb}, 0.987) 91.9%,
            rgb(${gradientRgb}) 100%
          )`,
              }}
            ></div>
          )}
          {session && session.email && (
            <Suspense fallback={null}>
              <AdminHeader email={session.email} isAdminPath={isAdminPath} />
            </Suspense>
          )}
          <Outlet />
          <style>{`
          a,
          .buttonLink,
          .iconButton {
            color: ${structTheme[page].main.link};
          }

          .icon {
            fill: ${structTheme[page].main.link};
          }

          a:hover,
          .buttonLink:hover,
          .iconButton:hover {
            color: ${structTheme[page].main.linkHover};
          }

          .icon:hover {
            fill: ${structTheme[page].main.linkHover};
          }

          .selected,
          ::selection {
            background: ${structTheme[page].menu2.link};
            color: antiquewhite;
          }

          .selected .icon {
            fill: antiquewhite;
          }
        `}</style>
        </div>
        <TanStackRouterDevtools position="bottom-right" />
        <Scripts />
      </body>
    </html>
  );
}
