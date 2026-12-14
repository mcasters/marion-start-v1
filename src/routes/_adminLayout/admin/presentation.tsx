import { createFileRoute } from "@tanstack/react-router";
import { LABEL } from "~/db/schema";
import s from "~/components/admin/admin.module.css";
import { getPresentationContentFn } from "~/server/server-functions/content";
import ImagesForm from "~/components/admin/common/image/imagesForm";
import { TextForm } from "~/components/admin/text/textForm";

export const Route = createFileRoute("/_adminLayout/admin/presentation")({
  loader: async () => await getPresentationContentFn(),
  ssr: false,
  component: RouteComponent,
});

function RouteComponent() {
  const { content, image } = Route.useLoaderData();

  return (
    <div className={s.container}>
      <h1 className={s.title1}>Contenus de la page Présentation</h1>
      <ImagesForm
        label={LABEL.PRESENTATION}
        images={image ? [image] : []}
        isMultiple={false}
        acceptSmallImage={true}
        title="Image de présentation (facultative)"
      />
      <div className="separate" />
      <TextForm
        dbKey={LABEL.PRESENTATION}
        isMeta={false}
        text={content[LABEL.PRESENTATION]}
        title="Présentation (facultatif)"
        isTextArea
      />
      <div className="separate" />
      <TextForm
        dbKey={LABEL.DEMARCHE}
        isMeta={false}
        text={content[LABEL.DEMARCHE]}
        title="Démarche artistique (facultatif)"
        isTextArea
      />
      <div className="separate" />
      <TextForm
        dbKey={LABEL.INSPIRATION}
        isMeta={false}
        text={content[LABEL.INSPIRATION]}
        title="Inspiration (facultatif)"
        isTextArea
      />
    </div>
  );
}
