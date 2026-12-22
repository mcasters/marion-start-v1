import { getSlide, splitImages } from "~/utils/imageUtils";
import s from "~/styles/layout.module.css";
import FormattedImage from "~/components/image/formattedImage";
import { TYPE } from "~/db/schema";
import Lightbox from "~/components/image/lightbox/lightbox";
import Gallery from "~/components/image/gallery/gallery";
import { useState } from "react";
import { Post } from "~/utils/type";

type Props = {
  post: Post;
  owner: string;
};

export default function PostArticle({ post, owner }: Props) {
  const [index, setIndex] = useState(-1);
  const alt = `Photo du post "${post.title}" de ${owner}`;
  const { mainImages, images } = splitImages(post.images);

  return (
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
            onClick={() => setIndex(0)}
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
  );
}
