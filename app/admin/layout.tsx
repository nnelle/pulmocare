
import { requireDashboardAccess } from "@/lib/actions/auth.actions";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  try {
    const result = await requireDashboardAccess();

    console.log("DASHBOARD ACCESS GRANTED:", {
      userId: result.user.$id,
      email: result.user.email,
      role: result.profile.role,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "";

    console.error("DASHBOARD LAYOUT ERROR:", error);

    if (message === "UNAUTHORIZED") {
      redirect("/login");
    }

    if (message === "FORBIDDEN") {
      redirect("/home");
    }

    redirect("/login");
  }

  return <div className="min-h-screen">{children}</div>;
}
