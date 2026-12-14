import React, { useState } from "react";
import { KeyMeta } from "~/utils/type";
import s from "../admin.module.css";
import { LABEL } from "~/db/schema";
import { updateMetaFn } from "~/server/server-functions/meta";
import { updateContentFn } from "~/server/server-functions/content";
import { useAlert } from "~/components/admin/context/alertProvider";
import { useRouter } from "@tanstack/react-router";
import FormButtons from "~/components/admin/common/button/FormButtons";
import { useQueryClient } from "@tanstack/react-query";

interface Props {
  dbKey: LABEL | KeyMeta;
  isMeta: boolean;
  text: string;
  title?: string;
  isPhone?: boolean;
  isEmail?: boolean;
  metaLayout?: boolean;
  isTextArea?: boolean;
}
export function TextForm({
  dbKey,
  isMeta,
  text,
  title,
  isPhone = false,
  isEmail = false,
  metaLayout = false,
  isTextArea = false,
}: Props) {
  const alert = useAlert();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [_text, set_text] = useState<string>(text);

  const handleSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();
    const res = isMeta
      ? await updateMetaFn({ data: { key: dbKey as KeyMeta, text: _text } })
      : await updateContentFn({ data: { key: dbKey as LABEL, text: _text } });
    alert(res.message, res.isError);
    await router.invalidate();
    if (isMeta) await queryClient.invalidateQueries({ queryKey: ["metas"] });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={metaLayout ? s.metaForm : undefined}
    >
      <label className="inputContainer">
        {title}
        {isTextArea ? (
          <textarea
            name="text"
            value={_text}
            onChange={(e) => set_text(e.target.value)}
            rows={metaLayout ? 4 : 7}
          />
        ) : (
          <input
            name="text"
            value={_text}
            onChange={(e) => set_text(e.target.value)}
            type={isPhone ? "tel" : isEmail ? "email" : "text"}
          />
        )}
      </label>
      <FormButtons onCancel={() => set_text(text)} disabled={text === _text} />
    </form>
  );
}
