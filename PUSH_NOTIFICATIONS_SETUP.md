# Web Push Notifications Setup

This portfolio uses the Web Push API. Visitors must explicitly enable notifications; installing the PWA alone cannot grant browser permission.

## 1. Install the dependency

The `web-push` dependency is already included in `package.json` and `package-lock.json`.

## 2. Generate VAPID keys

Run:

```bash
npx web-push generate-vapid-keys
```

Add the generated values to your local `.env.local` and to the Vercel project's Production environment variables:

```env
VAPID_PUBLIC_KEY=your_public_key
VAPID_PRIVATE_KEY=your_private_key
VAPID_SUBJECT=mailto:contact.mohammadsami@gmail.com
```

Keep `VAPID_PRIVATE_KEY` secret. Do not add it to any `NEXT_PUBLIC_*` variable or commit it to Git. The public key is returned by `/api/push/config`.

Use the same VAPID key pair for every deployment that serves existing subscriptions. Changing the key pair requires visitors to subscribe again.

## 3. Deploy

Deploy the `main` branch after configuring the Vercel environment variables. Redeploy after changing environment variables.

## Visitor flow

- On supported browsers, the site offers an **Enable Notifications** action.
- On iPhone/iPad, the PWA must first be added to the Home Screen and opened as an installed web app. Regular Safari tabs do not support iOS Web Push.
- The visitor must tap the button and approve browser notification permission.
- The subscription is stored in MongoDB and refreshed on later visits.
- Admins can tick **Send push notification to subscribers** when creating content. A notification is sent only when a draft is first published with that option enabled.
- Editing an already-published item does not send another notification.
- If the service worker script or VAPID public key changes, revisit the installed PWA and enable/refresh the subscription again.
