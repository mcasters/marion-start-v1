import { createFileRoute } from "@tanstack/react-router";
import s from "~/components/admin/admin.module.css";
import { getPostsFn } from "~/server/server-functions/posts";
import PostManagement from "~/components/admin/item/postManagement";

export const Route = createFileRoute("/_adminLayout/admin/posts")({
  loader: async () => await getPostsFn(),
  ssr: false,
  component: RouteComponent,
});

function RouteComponent() {
  const posts = Route.useLoaderData();

  return (
    <div className={s.container}>
      <h1 className={s.title1}>Les posts</h1>
      <h2 className={s.title2}>Liste des posts</h2>
      <PostManagement posts={posts} />
    </div>
  );
}
