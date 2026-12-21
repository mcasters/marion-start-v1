import { createFileRoute } from "@tanstack/react-router";
import { NotFound } from "~/components/NotFound";
import { WorkErrorComponent } from "~/components/WorkError";
import WorkPage from "~/components/work/workPage";
import { TYPE } from "~/db/schema";
import { getDrawingByYearFn } from "~/server/server-functions/drawings";
import { KEY_META } from "~/constants/admin";
import { seo } from "~/utils/indexUtils";

export const Route = createFileRoute("/_workLayout/dessins/annee/$year")({
  loader: async ({ params: { year } }) =>
    await getDrawingByYearFn({ data: year }),
  head: ({ match, loaderData }) => {
    const { metas } = match.context;
    const year = loaderData?.year;
    return {
      meta: [
        ...seo(
          `${metas[KEY_META.TITLE_DRAWING]} - Année ${year}`,
          `${metas[KEY_META.DESCRIPTION_DRAWING]} de l'année ${year}`,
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
  const { works, year } = Route.useLoaderData();
  return <WorkPage works={works} year={year} type={TYPE.DRAWING} />;
}
