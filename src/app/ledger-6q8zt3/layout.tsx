import type { Metadata } from "next";
import { NoSubscribePopup } from "@/components/Subscribe";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="admin">
      <NoSubscribePopup />
      {children}
    </div>
  );
}
