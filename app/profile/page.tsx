import { redirect } from "next/navigation";

import {
  getCurrentUser,
  getPatientProfile,
} from "@/lib/actions/auth.actions";

import ProfileContent from "@/components/ProfileContent";

export const dynamic = "force-dynamic";

const Profile = async () => {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const profile = await getPatientProfile(user.$id);

  return (
    <ProfileContent
      user={{
        $id: user.$id,
        name: user.name,
        email: user.email,
      }}
      profile={profile}
    />
  );
};

export default Profile;