import { createFileRoute, Outlet } from "@tanstack/react-router";
import Footer from "~/components/layout/footer";
import HomeHeader from "~/components/layout/header/homeHeader";
import { KEY_META } from "~/constants/admin";
import { getHomeLayout } from "~/utils/commonUtils";
import { HomeLayout } from "~/utils/type";
import { getHomeTextFn } from "~/server-functions/content";

export const Route = createFileRoute("/_homeLayout")({
  loader: async () => await getHomeTextFn(),
  component: Home_Layout,
});

function Home_Layout() {
  const { metas } = Route.useRouteContext();
  const homeText = Route.useLoaderData();
  const isPlainHomeLayout = getHomeLayout(metas) === HomeLayout.PLAIN;

  return (
    <>
      <HomeHeader
        isPlainHomeLayout={isPlainHomeLayout}
        title={metas.get(KEY_META.OWNER) || ""}
        introduction={homeText || ""}
      />
      <main>
        <Outlet />
      </main>
      <Footer themePage={"home"} />
    </>
  );
}
