"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Bell, BellRing, X } from "lucide-react";

function waitForActiveWorker(registration) {
  const worker =
    registration.installing || registration.waiting || registration.active;

  if (!worker) {
    return Promise.reject(new Error("Push service worker could not start."));
  }

  if (worker.state === "activated") return Promise.resolve();

  return new Promise((resolve, reject) => {
    const handleStateChange = () => {
      if (worker.state === "activated") {
        worker.removeEventListener("statechange", handleStateChange);
        resolve();
      } else if (worker.state === "redundant") {
        worker.removeEventListener("statechange", handleStateChange);
        reject(new Error("Push service worker failed to activate."));
      }
    };

    worker.addEventListener("statechange", handleStateChange);
    handleStateChange();
  });
}

function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  return Uint8Array.from([...rawData].map((char) => char.charCodeAt(0)));
}

const PROMPT_DISMISS_KEY = "sami-push-prompt-dismissed-at";
const PROMPT_DISMISS_DURATION_MS = 30 * 24 * 60 * 60 * 1000;

async function registerPushWorker() {
  const registration = await navigator.serviceWorker.register("/push/sw.js", {
    scope: "/push/",
  });
  await waitForActiveWorker(registration);
  return registration;
}

async function getPushConfig() {
  const response = await fetch("/api/push/config", { cache: "no-store" });
  const config = await response.json();

  if (!response.ok || !config.publicKey) {
    throw new Error(config.message || "Push notifications are not configured.");
  }

  return config;
}

async function saveSubscription(subscription) {
  const response = await fetch("/api/push/subscribe", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ subscription }),
  });
  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Could not save your subscription.");
  }
}

async function getOrCreateSubscription(registration, publicKey) {
  let subscription = await registration.pushManager.getSubscription();

  if (!subscription) {
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(publicKey),
    });
  }

  return subscription;
}

export default function PushNotificationPrompt() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    let active = true;
    let preparing = false;
    let permissionStatus = null;

    async function prepare() {
      if (preparing) return;
      preparing = true;

      try {
        if (pathname.startsWith("/admin")) {
          setVisible(false);
          return;
        }

        const canPush =
          "serviceWorker" in navigator &&
          "PushManager" in window &&
          "Notification" in window;

        if (!canPush) {
          setVisible(false);
          return;
        }

        const permission = Notification.permission;

        // Permission is the user's browser-level choice. Never show the
        // opt-in prompt again after they have allowed or blocked it.
        if (permission === "denied") {
          setVisible(false);
          return;
        }

        if (!navigator.onLine) return;

        const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
        const isStandalone =
          window.matchMedia("(display-mode: standalone)").matches ||
          navigator.standalone === true;

        if (isIOS && !isStandalone) {
          setVisible(false);
          return;
        }

        // Only users who have not decided on browser permission can see
        // the opt-in UI. Dismissal is remembered for 30 days.
        if (permission === "default") {
          const dismissedAt = Number(localStorage.getItem(PROMPT_DISMISS_KEY));
          const timeSinceDismissal = Date.now() - dismissedAt;

          if (
            dismissedAt &&
            timeSinceDismissal >= 0 &&
            timeSinceDismissal < PROMPT_DISMISS_DURATION_MS
          ) {
            setVisible(false);
            return;
          }

          if (dismissedAt) localStorage.removeItem(PROMPT_DISMISS_KEY);
        } else {
          setVisible(false);
        }

        const config = await getPushConfig();
        if (!active) return;

        setSupported(true);

        const registration = await registerPushWorker();
        if (!active) return;

        const existing = await registration.pushManager.getSubscription();

        if (existing) {
          try {
            await saveSubscription(existing);
          } catch (error) {
            // A server outage must not cause an already-subscribed visitor
            // to see the opt-in prompt again.
            console.error("Refresh push subscription error:", error);
          }

          if (active) setVisible(false);
          return;
        }

        if (permission === "granted") {
          // The visitor has already granted browser permission. Restore a
          // missing subscription silently instead of displaying the prompt.
          try {
            const subscription = await getOrCreateSubscription(
              registration,
              config.publicKey
            );
            if (!active) return;
            await saveSubscription(subscription);
          } catch (error) {
            console.error("Push subscription recovery error:", error);
          }

          if (active) setVisible(false);
          return;
        }

        if (active && Notification.permission === "default") {
          setVisible(true);
        }
      } catch (error) {
        console.error("Push notification setup error:", error);
      } finally {
        preparing = false;
      }
    }

    prepare();

    window.addEventListener("online", prepare);
    window.addEventListener("focus", prepare);
    document.addEventListener("visibilitychange", prepare);

    if ("permissions" in navigator && navigator.permissions?.query) {
      navigator.permissions
        .query({ name: "notifications" })
        .then((status) => {
          if (!active) return;
          permissionStatus = status;
          permissionStatus.addEventListener("change", prepare);
        })
        .catch(() => {
          // The Permissions API is not supported consistently in every browser.
        });
    }

    return () => {
      active = false;
      window.removeEventListener("online", prepare);
      window.removeEventListener("focus", prepare);
      document.removeEventListener("visibilitychange", prepare);
      permissionStatus?.removeEventListener("change", prepare);
    };
  }, [pathname]);

  async function enableNotifications() {
    if (!supported || busy) return;

    setBusy(true);
    setMessage("");

    try {
      const permission =
        Notification.permission === "granted"
          ? "granted"
          : await Notification.requestPermission();

      if (permission !== "granted") {
        setVisible(false);
        setMessage("");
        return;
      }

      const config = await getPushConfig();
      const registration = await registerPushWorker();
      const subscription = await getOrCreateSubscription(
        registration,
        config.publicKey
      );

      await saveSubscription(subscription);
      setVisible(false);
      setMessage("");
      localStorage.removeItem(PROMPT_DISMISS_KEY);
    } catch (error) {
      setMessage(error.message || "Could not enable notifications.");
    } finally {
      setBusy(false);
    }
  }

  if (!visible || !supported) return null;

  return (
    <aside
      className="fixed bottom-3 left-3 right-3 z-[90] mx-auto max-w-sm rounded-xl border bg-[#111713]/95 p-3 text-white shadow-xl shadow-black/30 backdrop-blur-xl sm:bottom-5 sm:left-auto sm:right-5"
      style={{ borderColor: "color-mix(in srgb, var(--accent) 42%, transparent)" }}
    >
      <div className="flex items-start gap-2.5">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--accent)]/10 text-[var(--accent)]">
          <BellRing size={18} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h2 className="pt-0.5 text-sm font-semibold">Get updates from Sami Dev.</h2>
            <button
              type="button"
              onClick={() => {
                localStorage.setItem(PROMPT_DISMISS_KEY, String(Date.now()));
                setVisible(false);
              }}
              aria-label="Dismiss notification prompt"
              className="rounded-md p-1 text-zinc-400 transition hover:bg-white/10 hover:text-white"
            >
              <X size={15} />
            </button>
          </div>
          <p className="mt-1 text-xs leading-5 text-zinc-400">
            Get notified when a new blog post or project is published.
          </p>
          {message && <p className="mt-2 text-xs text-amber-300">{message}</p>}
          <button
            type="button"
            onClick={enableNotifications}
            disabled={busy}
            className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-2 text-xs font-semibold text-black transition hover:opacity-90 disabled:cursor-wait disabled:opacity-60"
          >
            <Bell size={14} />
            {busy ? "Enabling..." : "Enable Notifications"}
          </button>
        </div>
      </div>
    </aside>
  );
}
