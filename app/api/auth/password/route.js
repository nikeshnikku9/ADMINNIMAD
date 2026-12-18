import { getCurrentUser } from "@/lib/auth";
import { readAccount, saveAccount } from "@/lib/accounts";
import { updatePassword } from "@/lib/update-password";

export function POST(req) {
  return updatePassword(req, { getCurrentUser, readAccount, saveAccount });
}
