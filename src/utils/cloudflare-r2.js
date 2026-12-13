import { createHash, createHmac } from "node:crypto";

const sha256 = (value) => createHash("sha256").update(value).digest("hex");
const hmac = (key, value, encoding) => createHmac("sha256", key).update(value).digest(encoding);

function requiredEnv(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name} configuration`);
  return value;
}

async function uploadR2Object({ key, body, contentType }) {
  const accountId = requiredEnv("R2_ACCOUNT_ID");
  const accessKeyId = requiredEnv("R2_ACCESS_KEY_ID");
  const secretAccessKey = requiredEnv("R2_SECRET_ACCESS_KEY");
  const bucket = requiredEnv("R2_BUCKET_NAME");
  const publicBaseUrl = requiredEnv("R2_PUBLIC_URL").replace(/\/+$/, "");

  const host = `${accountId}.r2.cloudflarestorage.com`;
  const path = `/${[bucket, ...key.split("/")].map(encodeURIComponent).join("/")}`;
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);
  const payloadHash = sha256(body);
  const canonicalHeaders = `host:${host}\nx-amz-content-sha256:${payloadHash}\nx-amz-date:${amzDate}\n`;
  const signedHeaders = "host;x-amz-content-sha256;x-amz-date";
  const canonicalRequest = ["PUT", path, "", canonicalHeaders, signedHeaders, payloadHash].join("\n");
  const scope = `${dateStamp}/auto/s3/aws4_request`;
  const stringToSign = ["AWS4-HMAC-SHA256", amzDate, scope, sha256(canonicalRequest)].join("\n");
  const dateKey = hmac(`AWS4${secretAccessKey}`, dateStamp);
  const regionKey = hmac(dateKey, "auto");
  const serviceKey = hmac(regionKey, "s3");
  const signingKey = hmac(serviceKey, "aws4_request");
  const signature = hmac(signingKey, stringToSign, "hex");
  const authorization = `AWS4-HMAC-SHA256 Credential=${accessKeyId}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;

  const response = await fetch(`https://${host}${path}`, {
    method: "PUT",
    headers: {
      Authorization: authorization,
      "Content-Type": contentType,
      "x-amz-content-sha256": payloadHash,
      "x-amz-date": amzDate
    },
    body
  });
  if (!response.ok) {
    const detail = await response.text();
    console.error("Cloudflare R2 upload failed:", response.status, detail.slice(0, 300));
    throw new Error("Cloudflare R2 upload failed");
  }

  const encodedKey = key.split("/").map(encodeURIComponent).join("/");
  return `${publicBaseUrl}/${encodedKey}`;
}

export async function uploadProfileImage({ userId, body, contentType, extension }) {
  const hash = createHash("sha256").update(body).digest("hex").slice(0, 16);
  const key = `profile-images/${userId}/${Date.now()}-${hash}.${extension}`;
  return uploadR2Object({ key, body, contentType });
}

export async function uploadProductImage({ productId, slot, body, contentType, extension }) {
  const hash = createHash("sha256").update(body).digest("hex").slice(0, 16);
  const key = `product-images/${productId}/slot-${slot}/${Date.now()}-${hash}.${extension}`;
  return uploadR2Object({ key, body, contentType });
}

export function detectImageType(body) {
  if (body.length >= 8 && body.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) {
    return { contentType: "image/png", extension: "png" };
  }
  if (body.length >= 3 && body[0] === 0xff && body[1] === 0xd8 && body[2] === 0xff) {
    return { contentType: "image/jpeg", extension: "jpg" };
  }
  if (body.length >= 12 && body.toString("ascii", 0, 4) === "RIFF" && body.toString("ascii", 8, 12) === "WEBP") {
    return { contentType: "image/webp", extension: "webp" };
  }
  return null;
}
