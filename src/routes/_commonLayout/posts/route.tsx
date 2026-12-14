import {
  createFileRoute,
  rootRouteId,
  useRouteContext,
} from "@tanstack/react-router";
import s from "~/styles/page.module.css";
import { getPostsFn } from "~/server/server-functions/posts";
import React from "react";
import { KEY_META } from "~/constants/admin";
import PostArticle from "~/components/postArticle";

export const Route = createFileRoute("/_commonLayout/posts")({
  loader: async () => await getPostsFn(),
  component: RouteComponent,
});

function RouteComponent() {
  const posts = Route.useLoaderData();
  const { metas } = useRouteContext({ from: rootRouteId });
  const owner = metas[KEY_META.OWNER];

  return (
    <>
      <h1 className={"hidden"}>Posts</h1>
      {posts.map((post, i) => (
        <>
          <PostArticle post={post} owner={owner!} />
          {i + 1 < posts.length && <div className={s.separate}>***</div>}
        </>
      ))}
    </>
  );
}
