# Web Push Notifications Setup

This portfolio uses the Web Push API. Visitors must explicitly enable notifications; installing the PWA alone cannot grant browser permission.

## 1. Install the dependency

Run locally after checking out this branch:

```bash
npm install web-push
```

This updates `package-lock.json` as well.

## 2. Generate VAPID keys

Run:

```bash
npx web-push generate-vapid-keys
```

Add the generated values to your local `.env.local` and to the Vercel project's Production (and Preview, if needed) environment variables:

```env
VAPID_PUBLIC_KEY=your_public_key
VAPID_PRIVATE_KEY=your_private_key
VAPID_SUBJECT=mailto:contact.mohammadsami@gmail.com
```

Keep `VAPID_PRIVATE_KEY` secret. Do not add it to any `NEXT_PUBLIC_*` variable or commit it to Git.

## 3. Deploy

Deploy the feature branch after installing the dependency and configuring the environment variables. The public VAPID key is served by `/api/push/config`; the private key is only used on the server.

## Visitor flow

- On supported browsers, the site offers an **Enable Notifications** action.
- On iPhone/iPad, the PWA must first be added to the Home Screen and opened as an installed web app.
- The visitor must tap the button and approve the browser permission prompt.
- The subscription is stored in MongoDB and automatically refreshed on later visits.
- Admins can tick **Send push notification to subscribers** when creating content. A notification is sent only when a draft is first published with that option enabled.
- Editing an already-published item does not send another notification.
