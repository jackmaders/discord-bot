import { verifyDiscordSignature } from "@/shared/discord/verify.ts";
import { createEd25519TestSigner } from "@test/vitest/fixtures/ed25519.ts";

describe("verifyDiscordSignature", () => {
  it("returns true for a valid Ed25519 signature", async () => {
    const signer = await createEd25519TestSigner(),
      rawBody = JSON.stringify({ type: 1 }),
      { signatureHex, timestamp } = await signer.signBody(rawBody),
      valid = await verifyDiscordSignature({
        publicKeyHex: signer.publicKeyHex,
        rawBody,
        signatureHex,
        timestamp,
      });

    expect(valid).toBe(true);
  });

  it("returns false when signature or timestamp is missing", async () => {
    const signer = await createEd25519TestSigner(),
      missingSig = await verifyDiscordSignature({
        publicKeyHex: signer.publicKeyHex,
        rawBody: "{}",
        signatureHex: undefined,
        timestamp: "1700000000",
      });

    expect(missingSig).toBe(false);
  });

  it("returns false for malformed hex or invalid key", async () => {
    const badHex = await verifyDiscordSignature({
        publicKeyHex: "zzzz",
        rawBody: "{}",
        signatureHex: "abcd",
        timestamp: "1700000000",
      }),
      wrongLength = await verifyDiscordSignature({
        publicKeyHex: "abcd",
        rawBody: "{}",
        signatureHex: "abcd",
        timestamp: "1700000000",
      });

    expect(badHex).toBe(false);
    expect(wrongLength).toBe(false);
  });
});
