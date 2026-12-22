import {
  createFileRoute,
  rootRouteId,
  useRouteContext,
} from "@tanstack/react-router";
import s from "~/styles/layout.module.css";
import Header from "~/components/layout/header/header";
import { getPostsFn } from "~/server/server-functions/posts";
import { KEY_META } from "~/constants/admin";
import PostArticle from "~/components/postArticle";
import React, { Fragment } from "react";

export const Route = createFileRoute("/posts")({
  loader: async () => await getPostsFn(),
  component: CommonLayout,
});

function CommonLayout() {
  const posts = Route.useLoaderData();
  const { metas } = useRouteContext({ from: rootRouteId });
  const owner = metas[KEY_META.OWNER];

  return (
    <>
      <Header themePage={"other"} />
      <main className={s.main}>
        <h1 className={"hidden"}>Posts</h1>
        {posts.map((post, i) => (
          <Fragment key={i}>
            <PostArticle post={post} owner={owner!} />
            {i + 1 < posts.length && <div className={s.separate}>***</div>}
          </Fragment>
        ))}
      </main>
    </>
  );
}
