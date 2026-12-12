import { createClient } from "@/lib/supabase/server";

/**
 * Server-side owner authentication check.
 * Verifies that the currently authenticated Supabase Auth user matches
 * the designated OWNER_USER_ID environment variable.
 *
 * NEVER expose OWNER_USER_ID or owner checks to client-side code.
 */
export async function verifyOwner(): Promise<{ isOwner: boolean; userId: string | null }> {
  try {
    const supabase = await createClient();
    const { data: { user }, error } = await supabase.auth.getUser();

    if (error || !user) {
      return { isOwner: false, userId: null };
    }

    const designatedOwnerId = process.env.OWNER_USER_ID;

    if (!designatedOwnerId) {
      // If OWNER_USER_ID is not configured in the environment,
      // fail closed (no owner access granted).
      return { isOwner: false, userId: user.id };
    }

    const isOwner = user.id === designatedOwnerId;
    return { isOwner, userId: user.id };
  } catch {
    return { isOwner: false, userId: null };
  }
}

/**
 * Enforces owner access on server actions or API routes.
 * Throws an error if the user is not authenticated as the owner.
 */
export async function requireOwner(): Promise<string> {
  const { isOwner, userId } = await verifyOwner();

  if (!userId) {
    throw new Error("Unauthorized: Authentication required.");
  }

  if (!isOwner) {
    throw new Error("Forbidden: Owner privileges required.");
  }

  return userId;
}
