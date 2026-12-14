import { createFileRoute } from "@tanstack/react-router";
import { LABEL } from "~/db/schema";
import s from "~/components/admin/admin.module.css";
import { TextForm } from "~/components/admin/text/textForm";
import { getContactContentFn } from "~/server/server-functions/content";

export const Route = createFileRoute("/_adminLayout/admin/contact")({
  loader: async () => await getContactContentFn(),
  ssr: false,
  component: RouteComponent,
});

function RouteComponent() {
  const contents = Route.useLoaderData();

  return (
    <div className={s.container}>
      <h1 className={s.title1}>Contenus de la page contact</h1>
      <TextForm
        dbKey={LABEL.ADDRESS}
        isMeta={false}
        text={contents[LABEL.ADDRESS]}
        title="Adresse"
      />
      <div className="separate" />
      <TextForm
        dbKey={LABEL.PHONE}
        isMeta={false}
        text={contents[LABEL.PHONE]}
        title="Téléphone"
        isPhone
      />
      <div className="separate" />
      <TextForm
        dbKey={LABEL.EMAIL}
        isMeta={false}
        text={contents[LABEL.EMAIL]}
        title="E-mail"
        isEmail
      />
      <div className="separate" />
      <TextForm
        dbKey={LABEL.TEXT_CONTACT}
        isMeta={false}
        text={contents[LABEL.TEXT_CONTACT]}
        title="Texte d'accompagnement (facultatif)"
      />
    </div>
  );
}
