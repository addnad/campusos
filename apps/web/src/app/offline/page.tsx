export const metadata = { title: "Offline" };

// This page is served from the service worker's cache, usually with no
// network for the app's scripts, so retrying is wired up with a small
// inline script rather than a React handler that may never hydrate.
// The address bar still shows the page the student asked for, so a
// reload goes back there.
const RETRY = `
  document.getElementById("retry").addEventListener("click", function () { location.reload(); });
  window.addEventListener("online", function () { location.reload(); });
`;

export default function Offline() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-ground px-6">
      <div className="w-full max-w-md">
        <h1 className="font-display text-4xl uppercase leading-[0.95] text-ink">No connection</h1>
        <p className="mt-4 text-lg text-muted">
          CampusOS needs the network to show your day. It will be here when you
          are back.
        </p>
        <button
          id="retry"
          type="button"
          className="mt-8 inline-flex rounded-full bg-ink px-8 py-4 text-lg font-bold text-ground hover:opacity-80"
        >
          Try again
        </button>
        <script dangerouslySetInnerHTML={{ __html: RETRY }} />
      </div>
    </main>
  );
}
