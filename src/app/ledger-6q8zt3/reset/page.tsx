import Link from "next/link";
import { ADMIN_PATH, MIN_PASSWORD_LENGTH, isAdmin, resetTokenValid } from "@/lib/admin-auth";
import { supabaseConfigured } from "@/lib/supabase";
import { NewPasswordForm } from "../AdminForms";

type Props = { searchParams: Promise<{ token?: string }> };

/** Opened from the emailed reset link, or from "Change password" while signed in. */
export default async function ResetPassword({ searchParams }: Props) {
  const { token = "" } = await searchParams;
  const signedIn = await isAdmin();
  const tokenOk = !signedIn && (await resetTokenValid(token));

  let body: React.ReactNode;
  if (!supabaseConfigured()) {
    body = <p className="admin__warn">Changing the password needs Supabase to be connected (SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY).</p>;
  } else if (signedIn || tokenOk) {
    body = <NewPasswordForm token={tokenOk ? token : undefined} minLength={MIN_PASSWORD_LENGTH} />;
  } else {
    body = (
      <p className="admin__warn">
        This reset link has expired or was already used. Go to the <Link href={ADMIN_PATH}>sign-in page</Link> and choose
        “Forgot your password?” to get a new one.
      </p>
    );
  }

  return (
    <section className="admin__page">
      <div className="wrap admin__narrow">
        <p className="admin__back">
          <Link href={ADMIN_PATH}>← Back to the dashboard</Link>
        </p>
        <h1 className="admin__title">{signedIn ? "Change password" : "Choose a new password"}</h1>
        {body}
      </div>
    </section>
  );
}
