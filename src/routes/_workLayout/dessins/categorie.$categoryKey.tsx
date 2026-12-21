import { createFileRoute } from "@tanstack/react-router";
import { NotFound } from "~/components/NotFound";
import { WorkErrorComponent } from "~/components/WorkError";
import { TYPE } from "~/db/schema";
import WorkPage from "~/components/work/workPage";
import { getDrawingsByCategoryFn } from "~/server/server-functions/drawings";
import { KEY_META } from "~/constants/admin";
import { seo } from "~/utils/indexUtils";

export const Route = createFileRoute(
  "/_workLayout/dessins/categorie/$categoryKey",
)({
  loader: async ({ params: { categoryKey } }) =>
    await getDrawingsByCategoryFn({ data: categoryKey }),
  head: ({ match, loaderData }) => {
    const { metas } = match.context;
    const categoryName = loaderData?.category.value;
    const text =
      categoryName === "Sans catégorie"
        ? categoryName
        : `Série ${categoryName}`;
    return {
      meta: [
        ...seo(
          `${metas[KEY_META.TITLE_DRAWING]} - ${text}`,
          `${metas[KEY_META.DESCRIPTION_DRAWING]} - ${text}`,
          metas,
        ),
      ],
    };
  },
  component: RouteComponent,
  errorComponent: WorkErrorComponent,
  notFoundComponent: () => {
    return <NotFound>Dessins introuvables</NotFound>;
  },
});

function RouteComponent() {
  const { works, category } = Route.useLoaderData();
  return <WorkPage works={works} category={category} type={TYPE.DRAWING} />;
}
