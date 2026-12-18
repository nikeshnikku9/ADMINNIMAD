import { readAccount } from "@/lib/accounts";
import { matchesPassword } from "@/lib/passwords";
import { AUTH_COOKIE, createSessionPayload, encodeSession, findUser } from "@/lib/session";

export async function POST(req) {
  try {
    const { email, password } = await req.json();
    const user = findUser(email);
    const account = user && await readAccount(user.email);

    if (!user || !(await matchesPassword(account, user, password))) {
      return Response.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const session = createSessionPayload(user, account.revision);
    const response = Response.json({ user: session });

    response.headers.append(
      "Set-Cookie",
      `${AUTH_COOKIE}=${encodeURIComponent(await encodeSession(session))}; Path=/; HttpOnly; SameSite=Lax${process.env.NODE_ENV === 'production' ? '; Secure' : ''}; Max-Age=${60 * 60 * 12}`
    );

    return response;
  } catch (error) {
    return Response.json({ error: "Login unavailable" }, { status: 500 });
  }
}
