"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Bell, BellRing, X } from "lucide-react";

function waitForActiveWorker(registration) {
  if (registration.active) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const worker = registration.installing || registration.waiting;
    if (!worker) return reject(new Error("Push service worker could not start."));
    worker.addEventListener("statechange", () => {
      if (worker.state === "activated") resolve();
      if (worker.state === "redundant") reject(new Error("Push service worker failed to activate."));
    });
  });
}

function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  return Uint8Array.from([...rawData].map((char) => char.charCodeAt(0)));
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
      if (sessionStorage.getItem("sami-push-dismissed") === "1") return;
      const canPush =
        "serviceWorker" in navigator &&
        "PushManager" in window &&
        "Notification" in window;

      if (!canPush) return;

      const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
      const isStandalone = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
      if (isIOS && !isStandalone) return;

      try {
        const configResponse = await fetch("/api/push/config", { cache: "no-store" });
        if (!configResponse.ok) return;
        const config = await configResponse.json();
        if (!config.publicKey || !active) return;

        setSupported(true);
        const registration = await navigator.serviceWorker.register("/push-sw.js", {
          scope: "/push/",
        });
        await waitForActiveWorker(registration);

        const existing = await registration.pushManager.getSubscription();
        if (existing) {
          await fetch("/api/push/subscribe", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ subscription: existing }),
          });
          return;
        }

        if (Notification.permission === "granted") {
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
    return () => {
      active = false;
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

      const configResponse = await fetch("/api/push/config", { cache: "no-store" });
      const config = await configResponse.json();
      if (!configResponse.ok || !config.publicKey) {
        throw new Error(config.message || "Push notifications are not configured.");
      }

      const registration = await navigator.serviceWorker.register("/push-sw.js", {
        scope: "/push/",
      });
      await waitForActiveWorker(registration);
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(config.publicKey),
      });

      const response = await fetch("/api/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subscription }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Could not save your subscription.");

      setVisible(false);
    } catch (error) {
      setMessage(error.message || "Could not enable notifications.");
    } finally {
      setBusy(false);
    }
  }

  if (!visible || !supported) return null;

  return (
    <aside className="fixed bottom-4 left-4 right-4 z-[90] mx-auto max-w-md rounded-2xl border border-[var(--accent)]/30 bg-[#111713]/95 p-4 text-white shadow-2xl shadow-black/30 backdrop-blur-xl sm:bottom-6 sm:left-auto sm:right-6">
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)]/10 text-[var(--accent)]">
          <BellRing size={21} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <h2 className="font-semibold">Get updates from Sami Dev.</h2>
            <button
              type="button"
              onClick={() => {
                sessionStorage.setItem("sami-push-dismissed", "1");
                setVisible(false);
              }}
              aria-label="Dismiss notification prompt"
              className="rounded-lg p-1 text-zinc-400 transition hover:bg-white/10 hover:text-white"
            >
              <X size={17} />
            </button>
          </div>
          <p className="mt-1 text-sm leading-6 text-zinc-400">
            Get notified when a new blog post or project is published.
          </p>
          {message && <p className="mt-2 text-xs text-amber-300">{message}</p>}
          <button
            type="button"
            onClick={enableNotifications}
            disabled={busy}
            className="mt-3 inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-black transition hover:opacity-90 disabled:cursor-wait disabled:opacity-60"
          >
            <Bell size={16} />
            {busy ? "Enabling..." : "Enable Notifications"}
          </button>
        </div>
      </div>
    </aside>
  );
}
