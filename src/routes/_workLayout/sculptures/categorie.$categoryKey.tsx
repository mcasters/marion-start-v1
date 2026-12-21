import { createFileRoute } from "@tanstack/react-router";
import { NotFound } from "~/components/NotFound";
import { WorkErrorComponent } from "~/components/WorkError";
import { TYPE } from "~/db/schema";
import WorkPage from "~/components/work/workPage";
import { getSculptureByCategoryFn } from "~/server/server-functions/sculptures";
import { KEY_META } from "~/constants/admin";
import { seo } from "~/utils/indexUtils";

export const Route = createFileRoute(
  "/_workLayout/sculptures/categorie/$categoryKey",
)({
  loader: async ({ params: { categoryKey } }) =>
    await getSculptureByCategoryFn({ data: categoryKey }),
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
          `${metas[KEY_META.TITLE_SCULPTURE]} - ${text}`,
          `${metas[KEY_META.DESCRIPTION_SCULPTURE]} - ${text}`,
          metas,
        ),
      ],
    };
  },
  component: RouteComponent,
  errorComponent: WorkErrorComponent,
  notFoundComponent: () => {
    return <NotFound>Sculptures introuvables</NotFound>;
  },
});

function RouteComponent() {
  const { works, category } = Route.useLoaderData();
  return <WorkPage works={works} category={category} type={TYPE.SCULPTURE} />;
}
