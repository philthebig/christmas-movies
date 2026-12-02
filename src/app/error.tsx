"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="page">
      <div className="empty">
        <h2>The list didn&apos;t load</h2>
        <p>The database may be waking up. Wait a few seconds, then try again.</p>
        <button
          type="button"
          className="button button-gold"
          onClick={() => {
            reset();
            window.location.reload();
          }}
        >
          Try again
        </button>
      </div>
    </main>
  );
}
