"use server";

import {
  Account,
  Client,
  Databases,
  Query,
} from "node-appwrite";

import { cookies } from "next/headers";

// ======================================================
// ENVIRONMENT VARIABLES
// ======================================================

const PROJECT_ID =
  process.env.PROJECT_ID!;

const API_KEY =
  process.env.API_KEY!;

const ENDPOINT =
  process.env.NEXT_PUBLIC_ENDPOINT!;

const DATABASE_ID =
  process.env.DATABASE_ID!;

const PROFILE_INFO_TABLE_ID =
  process.env.PROFILE_INFO_TABLE_ID!;

// ======================================================
// APPWRITE ADMIN CLIENT
// ======================================================

const createAdminClient = () => {
  const client = new Client()
    .setEndpoint(ENDPOINT)
    .setProject(PROJECT_ID)
    .setKey(API_KEY);

  return {
    account: new Account(client),
    databases: new Databases(client),
  };
};

// ======================================================
// GET CURRENT USER
// ======================================================

export const getUser = async () => {
  try {
    const { account } =
      createAdminClient();

    const cookieStore =
      await cookies();

    const sessionCookie =
      cookieStore.get(
        `a_session_${PROJECT_ID}`,
      );

    if (!sessionCookie?.value) {
      return null;
    }

    /*
     * Appwrite's server-side account
     * client does not automatically use
     * the browser session cookie.
     *
     * For this legacy patient action,
     * return null when the session cannot
     * be resolved here.
     *
     * The current authentication/profile
     * flow is handled by auth.actions.ts.
     */

    return null;
  } catch (error) {
    console.error(
      "Get user error:",
      error,
    );

    return null;
  }
};

// ======================================================
// CREATE USER / PATIENT PROFILE
// ======================================================

export const createUser = async ({
  userId,
}: {
  userId: string;
}) => {
  try {
    if (!userId) {
      throw new Error(
        "User ID is required.",
      );
    }

    const { databases } =
      createAdminClient();

    /*
     * Check whether a profile already
     * exists for this Appwrite user.
     */
    const existing =
      await databases.listDocuments(
        DATABASE_ID,
        PROFILE_INFO_TABLE_ID,
        [
          Query.equal(
            "userId",
            userId,
          ),
          Query.limit(1),
        ],
      );

    if (
      existing.documents.length > 0
    ) {
      return existing.documents[0];
    }

    /*
     * Create the patient profile.
     *
     * Your current Appwrite profile
     * collection requires firstName
     * and lastName, so we provide empty
     * values until the patient information
     * form is completed.
     */
    const profile =
      await databases.createDocument(
        DATABASE_ID,
        PROFILE_INFO_TABLE_ID,
        "unique()",
        {
          userId,
          firstName: "",
          lastName: "",
          role: "patient",
        },
      );

    return profile;
  } catch (error: any) {
    console.error(
      "Create patient profile error:",
      error,
    );

    throw new Error(
      error?.message ||
        "Failed to create patient profile.",
    );
  }
};