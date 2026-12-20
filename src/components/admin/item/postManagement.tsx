import React, { useEffect, useRef, useState } from "react";
import { Post } from "~/utils/type";
import { getEmptyPost, getThumbnailSrc } from "~/utils/commonUtils";
import SelectableList from "~/components/admin/common/selectableList/selectableList";
import SelectableRow from "~/components/admin/common/selectableList/selectableRow";
import PostForm from "~/components/admin/item/form/postForm";
import { TYPE } from "~/db/schema";
import {
  getCreateItemFn,
  getDeleteItemFn,
  getUpdateItemFn,
} from "~/server/server-functions";

interface Props {
  posts: Post[];
}
export default function PostManagement({ posts }: Props) {
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const deleteFn = getDeleteItemFn(TYPE.POST);

  useEffect(() => {
    if (editingPost) dialogRef.current?.showModal();
    else dialogRef.current?.close();
  }, [editingPost]);

  return (
    <>
      <SelectableList
        key={"posts"}
        items={posts}
        renderRow={(post) => {
          return (
            <SelectableRow
              part1={post.title}
              part2={new Date(post.date).getFullYear().toString()}
              imageSrc={getThumbnailSrc(post)}
              deleteFn={() => deleteFn({ data: { id: post.id } })}
            />
          );
        }}
        onDoubleClick={(post) => setEditingPost(post)}
      />
      <button
        onClick={() => setEditingPost(getEmptyPost())}
        className="adminButton"
      >
        Ajouter
      </button>
      <dialog
        ref={dialogRef}
        onClose={() => setEditingPost(null)}
        className={"dialog"}
      >
        {editingPost && (
          <>
            <h2>{`${editingPost.id === 0 ? "Ajout" : "Modification"}`}</h2>
            <PostForm
              key={editingPost.id}
              post={editingPost}
              onClose={() => setEditingPost(null)}
              serverFn={
                editingPost.id === 0
                  ? getCreateItemFn(TYPE.POST)
                  : getUpdateItemFn(TYPE.POST)
              }
            />
          </>
        )}
      </dialog>
    </>
  );
}
