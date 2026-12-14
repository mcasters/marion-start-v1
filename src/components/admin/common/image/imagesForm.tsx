import React, { useEffect, useState } from "react";
import { Image } from "~/utils/type";
import ImageInput from "~/components/admin/common/image/imageInput";
import { LABEL } from "~/db/schema";
import { updateImageContentFn } from "~/server/server-functions/content";
import { useRouter } from "@tanstack/react-router";
import { useAlert } from "~/components/admin/context/alertProvider";
import FormButtons from "~/components/admin/common/button/FormButtons";

type Props = {
  images: Image[];
  isMultiple: boolean;
  label: LABEL;
  acceptSmallImage: boolean;
  title?: string;
  isMain?: boolean;
};

export default function ImagesForm({
  images,
  isMultiple,
  label,
  acceptSmallImage,
  title,
  isMain = false,
}: Props) {
  const router = useRouter();
  const alert = useAlert();
  const [resetInput, setResetInput] = useState<number>(0);
  const [changed, setChanged] = useState<boolean>(false);
  const [_images, set_images] = useState<Image[]>(images);

  useEffect(() => {
    set_images(images);
  }, [images]);

  const reset = () => {
    setResetInput(resetInput + 1);
    set_images(images);
    setChanged(false);
  };

  const action = async (formData: FormData) => {
    const res = await updateImageContentFn({ data: formData });
    alert(res.message, res.isError);
    await router.invalidate();
    setResetInput(resetInput + 1);
    setChanged(false);
  };
  return (
    <form action={action}>
      <input type="hidden" name="key" value={label} />
      <input type="hidden" name="isMain" value={isMain?.toString()} />
      <ImageInput
        key={resetInput}
        filesPath={_images.map(
          (i: Image) => `/images/miscellaneous/sm/${i.filename}`,
        )}
        isMultiple={isMultiple}
        smallImageOption={acceptSmallImage}
        onDelete={(filename) => {
          set_images(_images.filter((i) => i.filename !== filename));
          setChanged(true);
        }}
        onAdd={() => setChanged(true)}
        title={title}
      />
      <FormButtons onCancel={reset} disabled={!changed} />
    </form>
  );
}
