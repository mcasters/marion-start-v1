import { createFileRoute } from "@tanstack/react-router";
import { NotFound } from "~/components/NotFound";
import { WorkErrorComponent } from "~/components/WorkError";
import WorkPage from "~/components/work/workPage";
import { TYPE } from "~/db/schema";
import { getSculptureByYearFn } from "~/server/server-functions/sculptures";
import { KEY_META } from "~/constants/admin";
import { seo } from "~/utils/indexUtils";

export const Route = createFileRoute("/_workLayout/sculptures/annee/$year")({
  loader: async ({ params: { year } }) =>
    await getSculptureByYearFn({ data: year }),
  head: ({ match, loaderData }) => {
    const { metas } = match.context;
    const year = loaderData?.year;
    return {
      meta: [
        ...seo(
          `${metas[KEY_META.TITLE_SCULPTURE]} - Année ${year}`,
          `${metas[KEY_META.DESCRIPTION_SCULPTURE]} de l'année ${year}`,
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
  const { works, year } = Route.useLoaderData();
  return <WorkPage works={works} year={year} type={TYPE.SCULPTURE} />;
}
