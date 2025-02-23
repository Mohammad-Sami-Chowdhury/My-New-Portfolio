export default function OfflinePage() {
  return (
    <div style={{ textAlign: "center", padding: "50px" }}>
      <h1 style={{ color: "red" }}>You're Offline</h1>
      <p>Check your internet connection and try again.</p>
      <button onClick={() => window.location.reload()}>Retry</button>
    </div>
  );
}
