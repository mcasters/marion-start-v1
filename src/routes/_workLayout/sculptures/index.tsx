import { createFileRoute } from "@tanstack/react-router";
import { getSculptureCategoriesFn } from "~/server/server-functions/sculptures";
import WorkIndex from "~/components/work/workIndex";
import { TYPE } from "~/db/schema";
import { KEY_META } from "~/constants/admin";
import { seo } from "~/utils/indexUtils";

export const Route = createFileRoute("/_workLayout/sculptures/")({
  loader: async () => await getSculptureCategoriesFn(),
  head: ({ match }) => {
    const { metas } = match.context;
    return {
      meta: [
        ...seo(
          metas[KEY_META.TITLE_SCULPTURE_HOME],
          metas[KEY_META.DESCRIPTION_SCULPTURE_HOME],
          metas,
        ),
      ],
    };
  },
  component: RouteComponent,
});

function RouteComponent() {
  const { categories, years } = Route.useLoaderData();
  return (
    <WorkIndex type={TYPE.SCULPTURE} categories={categories} years={years} />
  );
}
