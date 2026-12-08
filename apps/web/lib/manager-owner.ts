import { adminAllowed } from "./admin-guard";
import { currentUser } from "./auth";

/** Owner id for Stayshay's own apartments, managed from /admin/apartments. */
export const HQ_OWNER = "stayshay-hq";

/**
 * Whose manager records this request works on: Stayshay HQ when the admin console asks (header
 * `x-manager-scope: hq`, admin session required), otherwise the signed-in user. Null means not allowed.
 */
export async function managerOwnerId(req: Request): Promise<string | null> {
  if (req.headers.get("x-manager-scope") === "hq") return (await adminAllowed()) ? HQ_OWNER : null;
  return (await currentUser())?.id ?? null;
}
