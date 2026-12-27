// Prints a new pair of notification keys. Keep the private one out of git and chat.
const { createECDH } = require("node:crypto");

const pair = createECDH("prime256v1");
let privateKey;
do {
  pair.generateKeys();
  privateKey = pair.getPrivateKey();
} while (privateKey.length !== 32);
console.log(`VITE_VAPID_PUBLIC_KEY=${pair.getPublicKey("base64url")}`);
console.log(`VAPID_PRIVATE_KEY=${privateKey.toString("base64url")}`);
