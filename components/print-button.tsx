"use client";

export function PrintButton({ className = "" }: { className?: string }) {
  return (
    <button type="button" className={`btn btn-print no-print ${className}`} onClick={() => window.print()}>
      Download PDF
    </button>
  );
}
