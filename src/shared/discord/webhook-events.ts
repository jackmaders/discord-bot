import { z } from "zod";

import { ApplicationError } from "@/shared/errors/application-error.ts";

const webhookPingSchema = z.object({
    type: z.literal(0),
    version: z.number().optional(),
  }),
  webhookEventSchema = z.object({
    application_id: z.string().min(1),
    event: z.object({
      data: z.record(z.string(), z.unknown()).optional(),
      timestamp: z.string().min(1),
      type: z.string().min(1),
    }),
    type: z.literal(1),
    version: z.number().optional(),
  }),
  webhookPayloadSchema = z.discriminatedUnion("type", [webhookPingSchema, webhookEventSchema]);

/** Parsed Discord Webhook Event payload. */
export type DiscordWebhookPayload = z.infer<typeof webhookPayloadSchema>;

/**
 * Parses and validates an incoming Discord HTTP Webhook Event payload.
 *
 * @param rawBody - Raw JSON request body.
 *
 * @returns Validated webhook payload.
 */
export function parseWebhookEvent(rawBody: string): DiscordWebhookPayload {
  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawBody);
  } catch (error) {
    throw new ApplicationError("INVALID_JSON", "Invalid JSON webhook payload.", 400, error);
  }

  const result = webhookPayloadSchema.safeParse(parsedJson);
  if (!result.success) {
    throw new ApplicationError(
      "INVALID_WEBHOOK_PAYLOAD",
      "Unsupported Discord webhook payload.",
      400,
      result.error,
    );
  }
  return result.data;
}
