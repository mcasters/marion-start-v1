import { createFileRoute } from "@tanstack/react-router";
import { NotFound } from "~/components/NotFound";
import { WorkErrorComponent } from "~/components/WorkError";
import { getPaintingByYearFn } from "~/server-functions/paintings";
import WorkPage from "~/components/work/workPage";
import { TYPE } from "~/db/schema";
import { seo } from "~/utils/seo";
import { KEY_META } from "~/constants/admin";

export const Route = createFileRoute("/_workLayout/peintures/annee/$year")({
  loader: async ({ params: { year } }) =>
    await getPaintingByYearFn({ data: year }),
  head: ({ match, loaderData }) => {
    const { metas } = match.context;
    const year = loaderData?.year;
    return {
      meta: [
        ...seo({
          title: `${metas.get(KEY_META.TITLE_PAINTING)} - Année ${year}`,
          description: `${metas.get(KEY_META.DESCRIPTION_PAINTING)} de l'année ${year}`,
          metas,
        }),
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
