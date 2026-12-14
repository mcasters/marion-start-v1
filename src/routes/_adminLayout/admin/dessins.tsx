import { createFileRoute } from "@tanstack/react-router";
import { TYPE } from "~/db/schema";
import s from "~/components/admin/admin.module.css";
import WorkLayoutForm from "~/components/admin/item/form/workLayoutForm";
import WorkManagement from "~/components/admin/item/workManagement";
import { getAdminDrawingCategoriesFn } from "~/server/server-functions/drawings";
import CategoryManagement from "~/components/admin/item/categoryManagement";

export const Route = createFileRoute("/_adminLayout/admin/dessins")({
  loader: async () => await getAdminDrawingCategoriesFn(),
  ssr: false,
  component: RouteComponent,
});

function RouteComponent() {
  const type = TYPE.DRAWING;
  const { works, categories } = Route.useLoaderData();

  return (
    <div className={s.container}>
      <h1 className={s.title1}>Les dessins</h1>
      <h2 className={s.title2}>Mise en page</h2>
      <WorkLayoutForm type={type} />
      <div className="separate" />
      <h2 className={s.title2}>
        Gestion des dessins{" "}
        <span style={{ whiteSpace: "nowrap" }}>( total : {works.length} )</span>
      </h2>
      <WorkManagement works={works} categories={categories} type={type} />
      <div className="separate" />
      <CategoryManagement categories={categories} type={type} />
    </div>
  );
}
