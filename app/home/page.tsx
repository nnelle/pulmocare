import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/actions/auth.actions";
import HomeContent from "@/components/HomeContent";

export const dynamic = "force-dynamic";

const Home = async () => {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <HomeContent
      user={{
        $id: user.$id,
        name: user.name,
        email: user.email,
      }}
    />
  );
};

export default Home;