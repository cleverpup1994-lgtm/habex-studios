"use client";

export default function TryButton({ msg, children, className }: { msg?: string; children: React.ReactNode; className?: string }) {
  return (
    <button
      className={className}
      onClick={() => window.dispatchEvent(new CustomEvent("rgc-chat", { detail: msg ?? "" }))}
    >
      {children}
    </button>
  );
}
