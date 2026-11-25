import webpush from "web-push";
import { connectDB } from "./db";
import PushSubscription from "../models/PushSubscription";

function getWebPush() {
  const publicKey = process.env.VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT || "mailto:contact.mohammadsami@gmail.com";

  if (!publicKey || !privateKey) {
    throw new Error("Push notifications are not configured. Add VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY.");
  }

  webpush.setVapidDetails(subject, publicKey, privateKey);
  return webpush;
}

export async function sendPushNotification({ title, body, url, tag }) {
  const push = getWebPush();
  await connectDB();

  const subscriptions = await PushSubscription.find({}).lean();
  const payload = JSON.stringify({
    title,
    body: body || "A new update is available on Sami Dev.",
    url: url || "/",
    tag: tag || "sami-portfolio-update",
    icon: "/icons/icon-192x192.png",
    badge: "/icons/icon-96x96.png",
  });

  const results = await Promise.allSettled(
    subscriptions.map(async (subscription) => {
      try {
        await push.sendNotification(
          {
            endpoint: subscription.endpoint,
            expirationTime: subscription.expirationTime,
            keys: subscription.keys,
          },
          payload
        );
        return { endpoint: subscription.endpoint, sent: true };
      } catch (error) {
        if (error.statusCode === 404 || error.statusCode === 410) {
          await PushSubscription.deleteOne({ endpoint: subscription.endpoint });
        }
        throw error;
      }
    })
  );

  return {
    total: subscriptions.length,
    sent: results.filter((result) => result.status === "fulfilled").length,
    failed: results.filter((result) => result.status === "rejected").length,
  };
}
