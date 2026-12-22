import { createFileRoute } from "@tanstack/react-router";
import WorkIndex from "~/components/work/workIndex";
import { TYPE } from "~/db/schema";
import { getDrawingCategoriesFn } from "~/server/server-functions/drawings";
import { KEY_META } from "~/constants/admin";
import { seo } from "~/utils/indexUtils";
import CommonHeader from "~/components/layout/header/commonHeader";
import s from "~/styles/layout.module.css";

export const Route = createFileRoute("/dessins/")({
  loader: async () => await getDrawingCategoriesFn(),
  head: ({ match }) => {
    const { metas } = match.context;
    return {
      meta: [
        ...seo(
          metas[KEY_META.TITLE_DRAWING_HOME],
          metas[KEY_META.DESCRIPTION_DRAWING_HOME],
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
    <>
      <CommonHeader themePage={"work"} />
      <main className={s.main}>
        <WorkIndex type={TYPE.DRAWING} categories={categories} years={years} />
      </main>
    </>
  );
}
