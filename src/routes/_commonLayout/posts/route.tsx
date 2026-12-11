import {
  createFileRoute,
  rootRouteId,
  useRouteContext,
} from "@tanstack/react-router";
import s from "~/styles/page.module.css";
import { getPostsFn } from "~/server-functions/posts";
import FormattedImage from "~/components/image/formattedImage";
import { TYPE } from "~/db/schema";
import Lightbox from "~/components/image/lightbox/lightbox";
import { getSlide, splitImages } from "~/utils/imageUtils";
import Gallery from "~/components/image/gallery/gallery";
import React, { useState } from "react";
import { KEY_META } from "~/constants/admin";

export const Route = createFileRoute("/_commonLayout/posts")({
  loader: async () => await getPostsFn(),
  component: RouteComponent,
});

function RouteComponent() {
  const posts = Route.useLoaderData();
  const { metas } = useRouteContext({ from: rootRouteId });
  const owner = metas.get(KEY_META.OWNER);
  const [index, setIndex] = useState(-1);

  return (
    <>
      <h1 className={"hidden"}>Posts</h1>
      {posts.map((post, i) => {
        const alt = `Photo du post "${post.title}" de ${owner}`;
        const { mainImages, images } = splitImages(post.images);

        return (
          <>
            <article key={post.id} className={s.post}>
              {mainImages.length > 0 && (
                <>
                  <FormattedImage
                    folder={TYPE.POST}
                    filename={mainImages[0].filename}
                    width={mainImages[0].width}
                    height={mainImages[0].height}
                    displayW={{ small: 65, large: 30 }}
                    displayH={{ small: 35, large: 50 }}
                    onClick={() => setIndex(1)}
                    alt={alt}
                  />
                  <Lightbox
                    slides={[
                      getSlide(post.type, mainImages[0], alt, {
                        title: post.title,
                        year: post.date.getFullYear(),
                      }),
                    ]}
                    index={index}
                    onClose={() => setIndex(-1)}
                  />
                </>
              )}
              <div className={s.postInfo}>
                <h2>{post.title}</h2>
                <time>{post.date.getFullYear()}</time>
                <p>
                  <br />
                  {post.text}
                </p>
              </div>
              {images.length > 0 && <Gallery items={[post]} />}
            </article>
            {i + 1 < posts.length && <div className={s.separate}>***</div>}
          </>
        );
      })}
    </>
  );
}
