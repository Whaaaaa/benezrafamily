import sql, { initZyDb } from "@/lib/db";
import { sendUnsubscribeLink } from "@/lib/zy-email";

// The shared weekly email can't carry a personal unsubscribe link, so the
// unsubscribe page asks for an address and mails that subscriber their own
// link. The answer is the same whether or not the address is on the list.
export async function POST(req: Request) {
  const { email } = await req.json().catch(() => ({}));
  const address = String(email || "").trim().toLowerCase();
  if (!address.includes("@")) {
    return Response.json({ error: "Enter the email address you get the Dvar Torah at." }, { status: 400 });
  }
  await initZyDb();
  const rows = (await sql`
    SELECT email, token FROM zy_subscribers WHERE LOWER(email) = ${address} LIMIT 1
  `) as { email: string; token: string }[];
  if (rows[0]) {
    try {
      await sendUnsubscribeLink(rows[0].email, rows[0].token);
    } catch (err) {
      console.error("zy unsubscribe link failed", err);
      return Response.json({ error: "Couldn't send the email — please try again." }, { status: 500 });
    }
  }
  return Response.json({ ok: true });
}
