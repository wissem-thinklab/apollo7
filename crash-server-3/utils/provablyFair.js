import crypto from "crypto";

const HOUSE_EDGE = 0.01; // 1% house edge
const CLIENT_SEED = "fixed-client-seed"; // Fixed for simplicity; can be randomized later

export function generateServerSeed() {
  return crypto.randomBytes(32).toString("hex");
}

export function generateHashedSeed(serverSeed) {
  return crypto.createHash("sha256").update(serverSeed).digest("hex");
}

export function generateCrashPoint(serverSeed, nonce) {
  const hash = crypto
    .createHmac("sha256", serverSeed)
    .update(`${CLIENT_SEED}-${nonce}`)
    .digest("hex");
  const h = parseInt(hash.substring(0, 13), 16);
  const e = Math.pow(2, 52);
  const crash = Math.max(1, (e / (e - (h % e))) * (1 - HOUSE_EDGE));
  return parseFloat(crash.toFixed(2));
}