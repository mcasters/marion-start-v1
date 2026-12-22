import { createFileRoute } from "@tanstack/react-router";
import Slideshow from "~/components/image/slideshow/slideshow";
import {
  getHomeImagesFn,
  getHomeTextFn,
} from "~/server/server-functions/content";
import { KEY_META } from "~/constants/admin";
import { getHomeLayout, seo } from "~/utils/indexUtils";
import HomeHeader from "~/components/layout/header/homeHeader";
import { HomeLayout } from "~/utils/type";

export const Route = createFileRoute("/")({
  loader: async () => {
    const [images, text] = await Promise.all([
      getHomeImagesFn(),
      getHomeTextFn(),
    ]);
    return { images, text };
  },
  head: ({ match }) => {
    const { metas } = match.context;
    return {
      meta: [
        ...seo(
          metas[KEY_META.TITLE_HOME],
          metas[KEY_META.DESCRIPTION_HOME],
          metas,
        ),
      ],
    };
  },
  component: RouteComponent,
});

function RouteComponent() {
  const { images, text } = Route.useLoaderData();
  const { metas } = Route.useRouteContext();
  const isPlainHomeLayout = getHomeLayout(metas) === HomeLayout.PLAIN;

  return (
    <>
      <HomeHeader
        isPlainHomeLayout={isPlainHomeLayout}
        title={metas[KEY_META.OWNER]}
        introduction={text}
      />
      <main>
        <Slideshow images={images} />
      </main>
    </>
  );
}
