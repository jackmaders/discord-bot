import { createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";

import worker from "@/index.ts";
import { createEd25519TestSigner } from "@test/vitest/fixtures/ed25519.ts";

async function sendSignedPost(options: {
  body: string;
  path: string;
  publicKeyHex: string;
  signBody: (rawBody: string) => Promise<{ signatureHex: string; timestamp: string }>;
}) {
  const { signatureHex, timestamp } = await options.signBody(options.body),
    ctx = createExecutionContext(),
    request = new Request(`https://example.com${options.path}`, {
      body: options.body,
      headers: {
        "Content-Type": "application/json",
        "X-Signature-Ed25519": signatureHex,
        "X-Signature-Timestamp": timestamp,
      },
      method: "POST",
    }),
    response = await worker.fetch(
      request,
      { ...env, DISCORD_PUBLIC_KEY: options.publicKeyHex },
      ctx,
    );
  await waitOnExecutionContext(ctx);
  return response;
}

describe("worker routes", () => {
  it("responds to GET /health", async () => {
    const ctx = createExecutionContext(),
      response = await worker.fetch(new Request("https://example.com/health"), env, ctx);
    await waitOnExecutionContext(ctx);

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ ok: true });
  });

  it("handles Discord PING on POST /interactions", async () => {
    const signer = await createEd25519TestSigner(),
      response = await sendSignedPost({
        body: JSON.stringify({ type: 1 }),
        path: "/interactions",
        publicKeyHex: signer.publicKeyHex,
        signBody: signer.signBody,
      });

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ type: 1 });
  });

  it("rejects invalid signatures on POST /webhooks/discord", async () => {
    const ctx = createExecutionContext(),
      response = await worker.fetch(
        new Request("https://example.com/webhooks/discord", {
          body: JSON.stringify({ type: 0 }),
          method: "POST",
        }),
        env,
        ctx,
      );
    await waitOnExecutionContext(ctx);

    expect(response.status).toBe(401);
  });

  it("accepts signed webhook PING and events on POST /webhooks/discord", async () => {
    const signer = await createEd25519TestSigner(),
      pingRes = await sendSignedPost({
        body: JSON.stringify({ type: 0, version: 1 }),
        path: "/webhooks/discord",
        publicKeyHex: signer.publicKeyHex,
        signBody: signer.signBody,
      }),
      eventRes = await sendSignedPost({
        body: JSON.stringify({
          application_id: "app-1",
          event: { timestamp: "2026-01-01T00:00:00.000Z", type: "APPLICATION_AUTHORIZED" },
          type: 1,
          version: 1,
        }),
        path: "/webhooks/discord",
        publicKeyHex: signer.publicKeyHex,
        signBody: signer.signBody,
      });

    expect(pingRes.status).toBe(204);
    expect(eventRes.status).toBe(204);
  });

  it("returns 400 for invalid JSON or unsupported webhook payloads", async () => {
    const signer = await createEd25519TestSigner(),
      badJsonRes = await sendSignedPost({
        body: "{bad-json",
        path: "/webhooks/discord",
        publicKeyHex: signer.publicKeyHex,
        signBody: signer.signBody,
      }),
      badShapeRes = await sendSignedPost({
        body: JSON.stringify({ type: 99 }),
        path: "/webhooks/discord",
        publicKeyHex: signer.publicKeyHex,
        signBody: signer.signBody,
      });

    expect(badJsonRes.status).toBe(400);
    expect(badShapeRes.status).toBe(400);
  });
});
