import { getCurrentUser } from "@/lib/actions/auth.actions";

export const dynamic = "force-dynamic";

const TestAuth = async () => {
  const user = await getCurrentUser();

  return (
    <div className="p-10">
      <h1 className="text-2xl font-bold">
        Authentication Test
      </h1>

      {user ? (
        <div className="mt-5">
          <p>Logged in!</p>
          <p>User ID: {user.$id}</p>
          <p>Name: {user.name}</p>
          <p>Email: {user.email}</p>
        </div>
      ) : (
        <p className="mt-5">
          No authenticated user.
        </p>
      )}
    </div>
  );
};

export default TestAuth;