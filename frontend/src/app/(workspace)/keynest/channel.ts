// This key is per unlock, never persisted. HTTPS still authenticates the server.
const text = new TextEncoder();
function encode(bytes: Uint8Array) {
  return btoa(String.fromCharCode(...bytes));
}
function decode(value: string) {
  return Uint8Array.from(atob(value), (c) => c.charCodeAt(0));
}
export async function startChannel() {
  const algorithm = { name: "ECDH", namedCurve: "P-256" };
  const pair = await crypto.subtle.generateKey(algorithm, false, [
    "deriveBits",
  ]);
  const publicKey = encode(
    new Uint8Array(await crypto.subtle.exportKey("raw", pair.publicKey)),
  );
  return {
    publicKey,
    async finish(serverKey: string) {
      const peer = await crypto.subtle.importKey(
        "raw",
        decode(serverKey),
        algorithm,
        false,
        [],
      );
      const bits = await crypto.subtle.deriveBits(
        { name: "ECDH", public: peer },
        pair.privateKey,
        256,
      );
      return crypto.subtle.importKey(
        "raw",
        await crypto.subtle.digest("SHA-256", bits),
        "AES-GCM",
        false,
        ["encrypt", "decrypt"],
      );
    },
  };
}
export async function seal(key: CryptoKey, label: string, value: unknown) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = new Uint8Array(
    await crypto.subtle.encrypt(
      { name: "AES-GCM", iv, additionalData: text.encode(label) },
      key,
      text.encode(JSON.stringify(value)),
    ),
  );
  // Node stores the tag before the ciphertext; Web Crypto appends it.
  return encode(
    new Uint8Array([...iv, ...data.slice(-16), ...data.slice(0, -16)]),
  );
}
export async function open<T>(
  key: CryptoKey,
  label: string,
  box: string,
): Promise<T> {
  const data = decode(box);
  const plain = await crypto.subtle.decrypt(
    {
      name: "AES-GCM",
      iv: data.slice(0, 12),
      additionalData: text.encode(label),
    },
    key,
    new Uint8Array([...data.slice(28), ...data.slice(12, 28)]),
  );
  return JSON.parse(new TextDecoder().decode(plain));
}
