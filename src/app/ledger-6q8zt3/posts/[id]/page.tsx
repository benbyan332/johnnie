import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ADMIN_PATH, isAdmin } from "@/lib/admin-auth";
import type { Post } from "@/lib/posts";
import { db } from "@/lib/supabase";
import { PostEditor } from "../../AdminForms";

export default async function EditPost({ params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) redirect(ADMIN_PATH);
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { data } = await db().from("posts").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const post = data as Post;

  return (
    <section className="admin__page">
      <div className="wrap admin__narrow">
        <p className="admin__back">
          <Link href={ADMIN_PATH}>← Back to the dashboard</Link>
        </p>
        <h1 className="admin__title">Edit post</h1>
        <PostEditor post={post} />
      </div>
    </section>
  );
}
