const {
  createCipheriv, createECDH, createPrivateKey, hkdfSync, randomBytes, sign,
} = require("node:crypto");

const b64 = (value) => Buffer.from(value).toString("base64url");
const bytes = (value) => Buffer.from(value, "base64url");
const hkdf = (salt, key, info, length) =>
  Buffer.from(hkdfSync("sha256", key, salt, info, length));

// RFC 8291: only the subscribed browser can read the message.
function encrypt(text, { p256dh, auth }, { salt = randomBytes(16), privateKey } = {}) {
  const local = createECDH("prime256v1");
  if (privateKey) local.setPrivateKey(privateKey);
  else local.generateKeys();
  const browserKey = bytes(p256dh);
  const localKey = local.getPublicKey();
  const secret = hkdf(
    bytes(auth),
    local.computeSecret(browserKey),
    Buffer.concat([Buffer.from("WebPush: info\0"), browserKey, localKey]),
    32,
  );
  const key = hkdf(salt, secret, "Content-Encoding: aes128gcm\0", 16);
  const nonce = hkdf(salt, secret, "Content-Encoding: nonce\0", 12);
  const cipher = createCipheriv("aes-128-gcm", key, nonce);
  const recordSize = Buffer.alloc(4);
  recordSize.writeUInt32BE(4096);
  return Buffer.concat([
    salt, recordSize, Buffer.from([localKey.length]), localKey,
    cipher.update(Buffer.concat([Buffer.from(text), Buffer.from([2])])),
    cipher.final(), cipher.getAuthTag(),
  ]);
}

// RFC 8292: proves the message comes from this site.
function vapidHeader(endpoint, { publicKey, privateKey, subject }, now = Date.now()) {
  const point = bytes(publicKey);
  const key = createPrivateKey({
    format: "jwk",
    key: { kty: "EC", crv: "P-256", d: privateKey, x: b64(point.subarray(1, 33)), y: b64(point.subarray(33)) },
  });
  const token = `${b64(JSON.stringify({ typ: "JWT", alg: "ES256" }))}.${b64(JSON.stringify({
    aud: new URL(endpoint).origin, exp: Math.floor(now / 1000) + 43200, sub: subject,
  }))}`;
  const signature = sign("sha256", Buffer.from(token), { key, dsaEncoding: "ieee-p1363" });
  return `vapid t=${token}.${b64(signature)}, k=${publicKey}`;
}

module.exports = { encrypt, vapidHeader };
