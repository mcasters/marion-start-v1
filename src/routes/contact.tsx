import { createFileRoute } from "@tanstack/react-router";
import s from "~/styles/layout.module.css";
import Header from "~/components/layout/header/header";
import { getContactContentFn } from "~/server/server-functions/content";
import { seo } from "~/utils/indexUtils";
import { KEY_META } from "~/constants/admin";
import { LABEL } from "~/db/schema";
import InstagramIcon from "~/components/icons/instagramIcon";

export const Route = createFileRoute("/contact")({
  loader: async () => await getContactContentFn(),
  head: ({ match }) => {
    const { metas } = match.context;
    return {
      meta: [
        ...seo(
          metas[KEY_META.TITLE_CONTACT],
          metas[KEY_META.DESCRIPTION_CONTACT],
          metas,
        ),
      ],
    };
  },
  component: CommonLayout,
});

function CommonLayout() {
  const content = Route.useLoaderData();
  const { metas } = Route.useRouteContext();
  const owner = metas[KEY_META.OWNER];
  const instagram = metas[KEY_META.INSTAGRAM];
  const phone = content[LABEL.PHONE];
  const email = content[LABEL.EMAIL];
  const text = content[LABEL.TEXT_CONTACT];

  return (
    <>
      <Header themePage={"other"} />
      <main className={`${s.main} ${s.limitedWidth}`}>
        <h1 className="hidden">{`Contacter ${owner}`}</h1>
        <address className={s.section}>
          <p>{owner}</p>
          <p>{content[LABEL.ADDRESS]}</p>
          <br />
          <p>
            <a href={`tel:+33${phone}`}>{phone}</a>
          </p>
          <br />
          <p>
            <a href={`mailto:${email}`}>{email}</a>
          </p>
          {owner?.startsWith("T") && instagram && (
            <>
              <br />
              <br />
              <br />
              <a href={instagram} target="_blank" rel="noopener noreferrer">
                <InstagramIcon />
              </a>
            </>
          )}
        </address>
        {text !== "" && (
          <section className={s.section}>
            <br />
            <br />
            <br />
            <p>{text}</p>
          </section>
        )}
      </main>
    </>
  );
}
