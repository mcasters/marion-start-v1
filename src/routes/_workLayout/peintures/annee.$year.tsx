import { createFileRoute } from "@tanstack/react-router";
import { NotFound } from "~/components/NotFound";
import { WorkErrorComponent } from "~/components/WorkError";
import { getPaintingByYearFn } from "~/server/server-functions/paintings";
import WorkPage from "~/components/work/workPage";
import { TYPE } from "~/db/schema";
import { KEY_META } from "~/constants/admin";
import { seo } from "~/utils/indexUtils";

export const Route = createFileRoute("/_workLayout/peintures/annee/$year")({
  loader: async ({ params: { year } }) =>
    await getPaintingByYearFn({ data: year }),
  head: ({ match, loaderData }) => {
    const { metas } = match.context;
    const year = loaderData?.year;
    return {
      meta: [
        ...seo(
          `${metas[KEY_META.TITLE_PAINTING]} - Année ${year}`,
          `${metas[KEY_META.DESCRIPTION_PAINTING]} de l'année ${year}`,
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
  const { works, year } = Route.useLoaderData();
  return <WorkPage works={works} year={year} type={TYPE.PAINTING} />;
}
