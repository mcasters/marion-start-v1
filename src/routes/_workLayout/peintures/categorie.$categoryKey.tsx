import { createFileRoute } from "@tanstack/react-router";
import { NotFound } from "~/components/NotFound";
import { WorkErrorComponent } from "~/components/WorkError";
import { getPaintingsByCategoryFn } from "~/server/server-functions/paintings";
import { TYPE } from "~/db/schema";
import WorkPage from "~/components/work/workPage";
import { KEY_META } from "~/constants/admin";
import { seo } from "~/utils/indexUtils";

export const Route = createFileRoute(
  "/_workLayout/peintures/categorie/$categoryKey",
)({
  loader: async ({ params: { categoryKey } }) =>
    await getPaintingsByCategoryFn({ data: categoryKey }),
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
          `${metas[KEY_META.TITLE_PAINTING]} - ${text}`,
          `${metas[KEY_META.DESCRIPTION_PAINTING]} - ${text}`,
          metas,
        ),
      ],
    };
  },
  component: RouteComponent,
  errorComponent: WorkErrorComponent,
  notFoundComponent: () => {
    return <NotFound>Peintures introuvables</NotFound>;
  },
});

function RouteComponent() {
  const { works, category } = Route.useLoaderData();
  return <WorkPage works={works} category={category} type={TYPE.PAINTING} />;
}
