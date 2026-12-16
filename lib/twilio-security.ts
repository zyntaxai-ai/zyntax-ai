import crypto from "crypto";
import { NextRequest } from "next/server";

export async function verifyTwilioWebhook(
  req: NextRequest,
  formData: FormData
): Promise<boolean> {
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const signature = req.headers.get("x-twilio-signature");

  if (!authToken || !signature) {
    return false;
  }

  // Reconstruct the exact public URL Twilio signed (handles Vercel proxy headers)
  const appUrl = process.env.NEXT_PUBLIC_APP_URL;
  const reqUrl = new URL(req.url);
  const fullUrl = appUrl
    ? `${appUrl.replace(/\/$/, "")}${reqUrl.pathname}${reqUrl.search}`
    : req.url;

  // Collect and alphabetically sort all POST form parameters
  const params: Record<string, string> = {};
  formData.forEach((value, key) => {
    params[key] = String(value);
  });

  const sortedKeys = Object.keys(params).sort();
  let dataToSign = fullUrl;
  for (const key of sortedKeys) {
    dataToSign += key + params[key];
  }

  const expectedSignature = crypto
    .createHmac("sha1", authToken)
    .update(Buffer.from(dataToSign, "utf-8"))
    .digest("base64");

  const sigBuffer = Buffer.from(signature, "utf-8");
  const expectedBuffer = Buffer.from(expectedSignature, "utf-8");

  if (sigBuffer.length !== expectedBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(sigBuffer, expectedBuffer);
}
