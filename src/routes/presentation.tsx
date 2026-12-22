import { createFileRoute } from "@tanstack/react-router";
import s from "~/styles/layout.module.css";
import Header from "~/components/layout/header/header";
import { getPresentationContentFn } from "~/server/server-functions/content";
import { KEY_META } from "~/constants/admin";
import { seo } from "~/utils/indexUtils";
import { LABEL } from "~/db/schema";
import FormattedImage from "~/components/image/formattedImage";
import React from "react";

export const Route = createFileRoute("/presentation")({
  loader: async ({ context }) => {
    const { content, image } = await getPresentationContentFn();
    const owner = context.metas[KEY_META.OWNER];
    return { content, image, owner };
  },
  head: ({ match }) => {
    const { metas } = match.context;
    return {
      meta: [
        ...seo(
          metas[KEY_META.TITLE_PRESENTATION],
          metas[KEY_META.DESCRIPTION_PRESENTATION],
          metas,
        ),
      ],
    };
  },
  component: CommonLayout,
});

function CommonLayout() {
  const { content, image, owner } = Route.useLoaderData();
  const demarche = content[LABEL.DEMARCHE];
  const inspiration = content[LABEL.INSPIRATION];

  return (
    <>
      <Header themePage={"other"} />
      <main className={`${s.main} ${s.limitedWidth}`}>
        <h1 className="hidden">Présentation</h1>
        {image && (
          <FormattedImage
            folder="miscellaneous"
            filename={image.filename}
            width={image.width}
            height={image.height}
            displayW={{ small: 80, large: 35 }}
            displayH={{ small: 40, large: 40 }}
            alt={`Photo de ${owner}`}
            withLightbox={false}
          />
        )}
        <section className={s.section}>
          <p>{content[LABEL.PRESENTATION]}</p>
        </section>
        {demarche && (
          <section className={s.section}>
            <h2>Démarche artistique</h2>
            <p>{demarche}</p>
          </section>
        )}
        {inspiration && (
          <section className={s.section}>
            <h2>Inspirations</h2>
            <p>{inspiration}</p>
          </section>
        )}
      </main>
    </>
  );
}
