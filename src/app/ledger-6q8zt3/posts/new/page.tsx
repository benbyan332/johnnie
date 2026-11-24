import Link from "next/link";
import { redirect } from "next/navigation";
import { ADMIN_PATH, isAdmin } from "@/lib/admin-auth";
import { PostEditor } from "../../AdminForms";

export default async function NewPost() {
  if (!(await isAdmin())) redirect(ADMIN_PATH);
  return (
    <section className="admin__page">
      <div className="wrap admin__narrow">
        <p className="admin__back">
          <Link href={ADMIN_PATH}>← Back to the dashboard</Link>
        </p>
        <h1 className="admin__title">New post</h1>
        <PostEditor />
      </div>
    </section>
  );
}
