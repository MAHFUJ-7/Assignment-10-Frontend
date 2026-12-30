"use client";

import Link from "next/link";

export default function GlobalError({ error, reset }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#fbf6f0",
          color: "#241a1c",
          fontFamily: "system-ui, -apple-system, 'Segoe UI', sans-serif",
          padding: "24px",
        }}
      >
        <div style={{ maxWidth: 520, textAlign: "center" }}>
          <div
            style={{
              width: 56,
              height: 56,
              margin: "0 auto 20px",
              borderRadius: 18,
              background: "linear-gradient(135deg, #7d2334, #42101a)",
              display: "grid",
              placeItems: "center",
              color: "#fff7f1",
              fontSize: 26,
              fontWeight: 700,
            }}
            aria-hidden="true"
          >
            H
          </div>
          <h1 style={{ fontSize: 30, lineHeight: 1.15, margin: "0 0 12px", letterSpacing: "-0.02em" }}>
            Hemora couldn&apos;t finish loading.
          </h1>
          <p style={{ margin: "0 0 22px", color: "#7a686a", fontSize: 14, lineHeight: 1.6 }}>
            An unexpected error interrupted the app shell. Your data is safe — reload the page or
            press the button below to try again.
          </p>
          {error?.digest && (
            <p style={{ margin: "0 0 18px", fontSize: 12, color: "#9b8a8c" }}>
              Reference: {error.digest}
            </p>
          )}
          <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={() => reset()}
              style={{
                border: "none",
                borderRadius: 999,
                padding: "12px 22px",
                background: "#6f1d2b",
                color: "#fff7f1",
                fontWeight: 700,
                fontSize: 14,
                cursor: "pointer",
              }}
            >
              Reload Hemora
            </button>
            <Link
              href="/"
              style={{
                borderRadius: 999,
                padding: "11px 22px",
                border: "1px solid #e0cfc4",
                color: "#6f1d2b",
                fontWeight: 700,
                fontSize: 14,
                textDecoration: "none",
              }}
            >
              Back to home
            </Link>
          </div>
        </div>
      </body>
    </html>
  );
}
