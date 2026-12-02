const HEX_RADIX = 16,
  HEX_PAIR_LENGTH = 2;

function hexToBytes(hex: string) {
  if (hex.length === 0 || hex.length % HEX_PAIR_LENGTH !== 0 || !/^[0-9a-fA-F]+$/.test(hex)) {
    return null;
  }
  const bytes = new Uint8Array(hex.length / HEX_PAIR_LENGTH);
  for (let index = 0; index < bytes.length; index += 1) {
    const start = index * HEX_PAIR_LENGTH;
    bytes[index] = Number.parseInt(hex.slice(start, start + HEX_PAIR_LENGTH), HEX_RADIX);
  }
  return bytes;
}

/**
 * Verifies a Discord Ed25519 request signature using Cloudflare Workers Web Crypto
 * (`NODE-ED25519`).
 *
 * @param options - Raw request body, Discord signature headers, and application public key.
 *
 * @returns True when the signature is cryptographically valid.
 */
export async function verifyDiscordSignature(options: {
  publicKeyHex: string;
  rawBody: string;
  signatureHex: string | undefined;
  timestamp: string | undefined;
}) {
  if (!options.signatureHex || !options.timestamp) {
    return false;
  }

  const publicKeyBytes = hexToBytes(options.publicKeyHex),
    signatureBytes = hexToBytes(options.signatureHex);
  if (!publicKeyBytes || !signatureBytes) {
    return false;
  }

  try {
    const cryptoKey = await crypto.subtle.importKey(
        "raw",
        publicKeyBytes,
        { name: "NODE-ED25519", namedCurve: "NODE-ED25519" },
        false,
        ["verify"],
      ),
      payload = new TextEncoder().encode(`${options.timestamp}${options.rawBody}`);
    return await crypto.subtle.verify("NODE-ED25519", cryptoKey, signatureBytes, payload);
  } catch {
    return false;
  }
}
