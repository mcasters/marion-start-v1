import { createFileRoute } from "@tanstack/react-router";
import { TYPE } from "~/db/schema";
import s from "~/components/admin/admin.module.css";
import { getAdminPaintingCategoriesFn } from "~/server/server-functions/paintings";
import WorkLayoutForm from "~/components/admin/item/form/workLayoutForm";
import WorkManagement from "~/components/admin/item/workManagement";
import CategoryManagement from "~/components/admin/item/categoryManagement";

export const Route = createFileRoute("/_adminLayout/admin/peintures")({
  loader: async () => await getAdminPaintingCategoriesFn(),
  ssr: false,
  component: RouteComponent,
});

function RouteComponent() {
  const type = TYPE.PAINTING;
  const { works, categories } = Route.useLoaderData();

  return (
    <div className={s.container}>
      <h1 className={s.title1}>Les peintures</h1>
      <h2 className={s.title2}>Mise en page</h2>
      <WorkLayoutForm type={type} />
      <div className="separate" />
      <h2 className={s.title2}>
        Gestion des peintures{" "}
        <span style={{ whiteSpace: "nowrap" }}>( total : {works.length} )</span>
      </h2>
      <WorkManagement works={works} categories={categories} type={type} />
      <div className="separate" />
      <h2 className={s.title2}>Gestion des catégories</h2>
      <CategoryManagement categories={categories} type={type} />
    </div>
  );
}
