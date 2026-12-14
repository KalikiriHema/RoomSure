import crypto from "node:crypto";
import { z } from "zod";
import { ok, withApiHandler } from "@/lib/api-response";
import { requireSession } from "@/lib/session";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { recordAuditLog } from "@/lib/audit";

const orderSchema = z.object({
  invoiceId: z.string().min(1),
  amountInr: z.number().positive(),
});

export const POST = withApiHandler(async (req: Request) => {
  const limited = checkRateLimit(`v1:razorpay:order:${getClientIp(req)}`, {
    limit: 15,
    windowMs: 60 * 1000,
  });
  if (limited) return limited;

  const auth = await requireSession();
  if (auth.error) return auth.error;

  const body = await req.json();
  const { invoiceId, amountInr } = orderSchema.parse(body);

  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  const amountPaise = Math.round(amountInr * 100);

  let orderId = `order_dev_${crypto.randomBytes(6).toString("hex")}`;

  if (keyId && keySecret) {
    const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const res = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${authHeader}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: "INR",
        receipt: invoiceId,
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as { id: string };
      orderId = data.id;
    }
  }

  recordAuditLog({
    actorId: auth.user.id,
    actorRole: auth.user.role,
    action: "RAZORPAY_ORDER_CREATED",
    resource: "invoice",
    resourceId: invoiceId,
    ip: getClientIp(req),
    metadata: { orderId, amountInr },
  });

  return ok({ orderId, amountPaise, currency: "INR", invoiceId }, undefined, 201);
});
