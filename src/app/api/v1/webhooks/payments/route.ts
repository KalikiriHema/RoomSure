import { z } from "zod";
import { ok, withApiHandler } from "@/lib/api-response";
import { UnauthorizedError } from "@/lib/errors";
import { verifyWebhookSignature } from "@/lib/webhook";
import { recordAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

const paymentWebhookSchema = z.object({
  event: z.enum(["payment.captured", "payment.failed", "refund.processed"]),
  invoiceId: z.string().min(1),
  amount: z.number().positive(),
  currency: z.string().default("INR"),
});

export const POST = withApiHandler(async (req: Request) => {
  const secret = process.env.WEBHOOK_SECRET;
  if (!secret) {
    throw new UnauthorizedError("Webhook secret not configured");
  }

  const rawBody = await req.text();
  const signature = req.headers.get("x-roomsure-signature");

  if (!verifyWebhookSignature(rawBody, signature, secret)) {
    throw new UnauthorizedError("Invalid webhook signature");
  }

  const parsed = paymentWebhookSchema.parse(JSON.parse(rawBody));

  recordAuditLog({
    actorId: "webhook:payments",
    actorRole: "SYSTEM",
    action: parsed.event.toUpperCase(),
    resource: "invoice",
    resourceId: parsed.invoiceId,
    ip: getClientIp(req),
    metadata: { amount: parsed.amount, currency: parsed.currency },
  });

  return ok({ received: true, event: parsed.event, invoiceId: parsed.invoiceId });
});
