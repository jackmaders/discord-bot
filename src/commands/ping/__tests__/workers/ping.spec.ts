import { createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";

import worker from "@/index.ts";
import { createEd25519TestSigner } from "@test/vitest/fixtures/ed25519.ts";

describe("/ping command", () => {
  it("returns an ephemeral Pong! response", async () => {
    const signer = await createEd25519TestSigner(),
      body = JSON.stringify({
        application_id: "app-1",
        data: { id: "cmd-1", name: "ping", type: 1 },
        id: "int-1",
        token: "tok-1",
        type: 2,
        version: 1,
      }),
      { signatureHex, timestamp } = await signer.signBody(body),
      ctx = createExecutionContext(),
      response = await worker.fetch(
        new Request("https://example.com/interactions", {
          body,
          headers: {
            "Content-Type": "application/json",
            "X-Signature-Ed25519": signatureHex,
            "X-Signature-Timestamp": timestamp,
          },
          method: "POST",
        }),
        { ...env, DISCORD_PUBLIC_KEY: signer.publicKeyHex },
        ctx,
      );
    await waitOnExecutionContext(ctx);
    const json = await response.json<{
      data: { content: string; flags: number };
      type: number;
    }>();

    expect(response.status).toBe(200);
    expect(json.type).toBe(4);
    expect(json.data.content).toBe("Pong!");
    expect(json.data.flags).toBe(64);
  });
});
