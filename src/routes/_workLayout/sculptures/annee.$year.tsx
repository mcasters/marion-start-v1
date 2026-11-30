import { createFileRoute } from "@tanstack/react-router";
import { NotFound } from "~/components/NotFound";
import { WorkErrorComponent } from "~/components/WorkError";
import WorkPage from "~/components/work/workPage";
import { TYPE } from "~/db/schema";
import { getSculptureByYearFn } from "~/server-functions/sculptures";
import { seo } from "~/utils/seo";
import { KEY_META } from "~/constants/admin";

export const Route = createFileRoute("/_workLayout/sculptures/annee/$year")({
  loader: async ({ params: { year } }) =>
    await getSculptureByYearFn({ data: year }),
  head: ({ match, loaderData }) => {
    const { metas } = match.context;
    const year = loaderData?.year;
    return {
      meta: [
        ...seo({
          title: `${metas.get(KEY_META.TITLE_SCULPTURE)} - Année ${year}`,
          description: `${metas.get(KEY_META.DESCRIPTION_SCULPTURE)} de l'année ${year}`,
          metas,
        }),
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
  const { works, year } = Route.useLoaderData();
  return <WorkPage works={works} year={year} type={TYPE.SCULPTURE} />;
}
