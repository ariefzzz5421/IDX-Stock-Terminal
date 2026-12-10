import { getCurrentUser } from "@/lib/auth/session";

/** The terminal owner — the only account allowed into owner-only surfaces
 * such as the Alert Center. */
export const OWNER_USERNAME = "ariefz";

export function isOwnerUsername(username: string | null | undefined): boolean {
  return username?.trim().toLowerCase() === OWNER_USERNAME;
}

export async function isOwner(): Promise<boolean> {
  const user = await getCurrentUser();
  return isOwnerUsername(user?.username);
}

export async function isResearchAdmin(): Promise<boolean> {
  const user = await getCurrentUser();
  if (!user) return false;
  const allowed = new Set((process.env.AI_ANALYST_ADMIN_USERNAMES ?? "").split(",").map((v) => v.trim().toLowerCase()).filter(Boolean));
  return allowed.has(user.username.toLowerCase());
}
