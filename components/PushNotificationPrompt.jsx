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
    const timeoutId = setTimeout(() => {
      worker.removeEventListener("statechange", handleStateChange);
      reject(new Error("Push service worker activation timed out."));
    }, 8000);

    const finish = (callback, value) => {
      clearTimeout(timeoutId);
      worker.removeEventListener("statechange", handleStateChange);
      callback(value);
    };

    function handleStateChange() {
      if (worker.state === "activated") {
        finish(resolve);
      } else if (worker.state === "redundant") {
        finish(reject, new Error("Push service worker failed to activate."));
      }
    }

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
const PROMPT_DISMISS_DURATION_MS = 24 * 60 * 60 * 1000;

async function registerPushWorker() {
  const registration = await navigator.serviceWorker.register("/push/sw.js", {
    scope: "/push/",
  });
  await waitForActiveWorker(registration);
  return registration;
}

async function saveSubscription(subscription) {
  const response = await fetch("/api/push/subscribe", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ subscription }),
    signal: AbortSignal.timeout(6000),
  });
  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Could not save your subscription.");
  }
}

export default function PushNotificationPrompt() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    let active = true;

    async function prepare() {
      if (pathname.startsWith("/admin")) return;
      // Do not show setup UI or attempt server sync while the device is offline.
      if (!navigator.onLine) return;
      const dismissedAt = Number(localStorage.getItem(PROMPT_DISMISS_KEY));
      const timeSinceDismissal = Date.now() - dismissedAt;
      if (dismissedAt && timeSinceDismissal >= 0 && timeSinceDismissal < PROMPT_DISMISS_DURATION_MS) {
        return;
      }
      if (dismissedAt) localStorage.removeItem(PROMPT_DISMISS_KEY);

      const canPush =
        "serviceWorker" in navigator &&
        "PushManager" in window &&
        "Notification" in window;

      if (!canPush) return;

      const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
      const isStandalone =
        window.matchMedia("(display-mode: standalone)").matches ||
        navigator.standalone === true;

      if (isIOS && !isStandalone) return;

      try {
        const configResponse = await fetch("/api/push/config", {
          cache: "no-store",
          signal: AbortSignal.timeout(6000),
        });
        if (!configResponse.ok) return;
        const config = await configResponse.json();
        if (!config.publicKey || !active) return;

        setSupported(true);

        // Do not install a service worker just to display the opt-in prompt.
        // Existing subscribers are synchronized only when permission was
        // already granted by the browser.
        if (Notification.permission === "granted") {
          const registration = await registerPushWorker();
          const existing = await registration.pushManager.getSubscription();

          if (existing) {
            try {
              await saveSubscription(existing);
            } catch (error) {
              console.error("Refresh push subscription error:", error);
            }
            return;
          }

          setVisible(true);
          setMessage("Notifications are allowed. Finish enabling portfolio updates.");
        } else if (Notification.permission === "default") {
          setVisible(true);
        }
      } catch (error) {
        console.error("Push notification setup error:", error);
      }
    }

    prepare();

    // If the page was opened offline, retry the subscription sync once online.
    window.addEventListener("online", prepare);
    return () => {
      active = false;
      window.removeEventListener("online", prepare);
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
        setMessage("Notification permission was not granted. You can enable it later in browser settings.");
        return;
      }

      const configResponse = await fetch("/api/push/config", {
        cache: "no-store",
        signal: AbortSignal.timeout(6000),
      });
      const config = await configResponse.json();
      if (!configResponse.ok || !config.publicKey) {
        throw new Error(config.message || "Push notifications are not configured.");
      }

      const registration = await registerPushWorker();
      let subscription = await registration.pushManager.getSubscription();

      if (!subscription) {
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(config.publicKey),
        });
      }

      await saveSubscription(subscription);
      setVisible(false);
      setMessage("");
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
