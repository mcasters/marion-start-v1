import React, { useState } from "react";
import { Image, Post } from "~/utils/type";
import ImageInput from "~/components/admin/common/image/imageInput";
import { TYPE } from "~/db/schema";
import { useRouter } from "@tanstack/react-router";
import { getCreateItemFn, getUpdateItemFn } from "~/server-functions";
import { useAlert } from "~/components/admin/context/alertProvider";
import FormButtons from "~/components/admin/common/button/FormButtons";

interface Props {
  post: Post;
  onClose: () => void;
}

export default function PostForm({ post, onClose }: Props) {
  const alert = useAlert();
  const router = useRouter();
  const [workPost, setWorkPost] = useState<Post>(post);
  const fn =
    post.id === 0 ? getCreateItemFn(TYPE.POST) : getUpdateItemFn(TYPE.POST);

  const action = async (formData: FormData) => {
    const { message, isError } = await fn({ data: formData });
    alert(message, isError);
    if (!isError) {
      onClose();
      await router.invalidate();
    }
  };

  return (
    <form action={action}>
      <input name="type" type="hidden" value={TYPE.POST} />
      <input name="id" type="hidden" value={post.id} />
      <label>
        Titre *
        <input
          onChange={(e) => setWorkPost({ ...workPost, title: e.target.value })}
          name="title"
          type="text"
          value={workPost.title}
          placeholder="Titre"
          required
        />
      </label>
      <label>
        Date *
        <input
          name="date"
          type="number"
          min={1980}
          max={2100}
          value={new Date(workPost.date).getFullYear().toString()}
          onChange={(e) => {
            const parsedDate = new Date(e.target.value);
            const isValid = !isNaN(parsedDate.getTime());
            setWorkPost({
              ...workPost,
              date: isValid ? parsedDate : new Date(),
            });
          }}
          required
        />
      </label>
      <label>
        Texte
        <textarea
          onChange={(e) => setWorkPost({ ...workPost, text: e.target.value })}
          name="text"
          rows={7}
          value={workPost.text}
          placeholder="(Facultatif)"
        />
      </label>
      <br />
      <ImageInput
        key="main"
        filesPath={workPost.images
          .filter((i) => i.isMain)
          .map((i: Image) => `/images/${TYPE.POST}/sm/${i.filename}`)}
        smallImageOption={true}
        title="Image principale - une seule image (facultative)"
        isMain={true}
        onDelete={(filename: string) => {
          const images = workPost.images.filter(
            (image) => image.filename !== filename,
          );
          setWorkPost({ ...workPost, images });
        }}
      />
      <br />
      <ImageInput
        key="album"
        filesPath={workPost.images
          .filter((i) => !i.isMain)
          .map((i: Image) => `/images/${TYPE.POST}/sm/${i.filename}`)}
        isMultiple={true}
        smallImageOption={true}
        isMain={false}
        title="Album d'images (facultatif)"
        onDelete={(filename: string) => {
          const images = workPost.images.filter(
            (image) => image.filename !== filename,
          );
          setWorkPost({ ...workPost, images });
        }}
      />
      <FormButtons onCancel={onClose} />
    </form>
  );
}
