import { createFileRoute } from "@tanstack/react-router";
import { getPaintingCategoriesFn } from "~/server/server-functions/paintings";
import WorkIndex from "~/components/work/workIndex";
import { TYPE } from "~/db/schema";
import { KEY_META } from "~/constants/admin";
import { seo } from "~/utils/indexUtils";

export const Route = createFileRoute("/_workLayout/peintures/")({
  loader: async () => await getPaintingCategoriesFn(),
  head: ({ match }) => {
    const { metas } = match.context;
    return {
      meta: [
        ...seo(
          metas[KEY_META.TITLE_PAINTING_HOME],
          metas[KEY_META.DESCRIPTION_PAINTING_HOME],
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
    <WorkIndex type={TYPE.PAINTING} categories={categories} years={years} />
  );
}
