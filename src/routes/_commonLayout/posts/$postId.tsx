import {
  createFileRoute,
  rootRouteId,
  useRouteContext,
} from "@tanstack/react-router";
import { NotFound } from "~/components/NotFound";
import { WorkErrorComponent } from "~/components/WorkError";
import { getPostFn } from "~/server-functions/posts";
import Gallery from "~/components/image/gallery/gallery";
import s from "~/styles/page.module.css";
import { TYPE } from "~/db/schema";
import { KEY_META } from "~/constants/admin";
import { seo } from "~/utils/seo";
import FormattedImage from "~/components/image/formattedImage";
import React, { useMemo, useState } from "react";
import Lightbox from "~/components/image/lightbox/lightbox";
import {
  getGalleryDataForPost,
  getSlide,
  splitImages,
} from "~/utils/imageUtils";

export const Route = createFileRoute("/_commonLayout/posts/$postId")({
  loader: ({ params: { postId } }) => getPostFn({ data: { id: postId } }),
  head: ({ match }) => {
    const { metas } = match.context;
    return {
      meta: [
        ...seo({
          title: metas.get(KEY_META.TITLE_POST),
          description: metas.get(KEY_META.DESCRIPTION_POST),
          metas,
        }),
      ],
    };
  },
  component: RouteComponent,
  errorComponent: WorkErrorComponent,
  notFoundComponent: () => {
    return (
      <div className={s.postContainer}>
        <NotFound>Post introuvable</NotFound>
      </div>
    );
  },
});

function RouteComponent() {
  const post = Route.useLoaderData();
  const { metas } = useRouteContext({ from: rootRouteId });
  const owner = metas.get(KEY_META.OWNER);
  const [index, setIndex] = useState(-1);
  const alt = `Photo du post "${post.title}" de ${owner}`;

  const { mainImages, images } = splitImages(post.images);

  const mainSlide = useMemo(
    () =>
      mainImages.length
        ? getSlide(post.type, mainImages[0], alt, {
            title: post.title,
            year: post.date.getFullYear(),
          })
        : null,
    [post],
  );
  const galleryData = useMemo(
    () =>
      images.length
        ? getGalleryDataForPost(images, alt, {
            title: post.title,
            year: post.date.getFullYear(),
          })
        : null,
    [post],
  );

  return (
    <article className={s.postContainer}>
      {mainSlide && (
        <>
          <FormattedImage
            folder={TYPE.POST}
            filename={mainImages[0].filename}
            width={mainImages[0].width}
            height={mainImages[0].height}
            displayW={{ small: 65, large: 30 }}
            displayH={{ small: 35, large: 50 }}
            setIndex={() => setIndex(1)}
            alt={alt}
          />
          <Lightbox
            slides={[mainSlide]}
            index={index}
            onClose={() => setIndex(-1)}
          />
        </>
      )}
      <div className={s.postInfo}>
        <h2>{post.title}</h2>
        <time>{new Date(post.date).getFullYear()}</time>
        <p>
          <br />
          {post.text}
        </p>
      </div>
      {galleryData && <Gallery galleryData={galleryData} />}
    </article>
  );
}
