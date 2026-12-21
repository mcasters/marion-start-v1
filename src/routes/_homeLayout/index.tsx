import { createFileRoute } from "@tanstack/react-router";
import Slideshow from "~/components/image/slideshow/slideshow";
import { getHomeImagesFn } from "~/server/server-functions/content";
import { KEY_META } from "~/constants/admin";
import { seo } from "~/utils/indexUtils";

export const Route = createFileRoute("/_homeLayout/")({
  loader: async () => await getHomeImagesFn(),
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
  const images = Route.useLoaderData();
  return <Slideshow images={images} />;
}
