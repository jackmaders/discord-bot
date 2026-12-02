const HEX_BYTE_PAD = 2;

function bytesToHex(bytes: Uint8Array) {
  return [...bytes].map((byte) => byte.toString(16).padStart(HEX_BYTE_PAD, "0")).join("");
}

/**
 * Generates an Ed25519 keypair and returns a helper to sign Discord HTTP requests.
 *
 * @returns Public key hex and request-signing helper.
 */
export async function createEd25519TestSigner() {
  const keyPair = (await crypto.subtle.generateKey(
      { name: "NODE-ED25519", namedCurve: "NODE-ED25519" },
      true,
      ["sign", "verify"],
    )) as CryptoKeyPair,
    rawPublicKey = new Uint8Array(
      (await crypto.subtle.exportKey("raw", keyPair.publicKey)) as ArrayBuffer,
    ),
    publicKeyHex = bytesToHex(rawPublicKey);

  async function signBody(rawBody: string, timestamp = "1700000000") {
    const payload = new TextEncoder().encode(`${timestamp}${rawBody}`),
      signature = new Uint8Array(
        await crypto.subtle.sign("NODE-ED25519", keyPair.privateKey, payload),
      );
    return {
      signatureHex: bytesToHex(signature),
      timestamp,
    };
  }

  return {
    publicKeyHex,
    signBody,
  };
}
