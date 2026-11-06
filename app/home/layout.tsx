import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/actions/auth.actions";

export const dynamic = "force-dynamic";

export default async function HomeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return <>{children}</>;
}