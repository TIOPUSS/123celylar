"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Modal({
  title,
  children,
  onCloseHref,
  size = "md",
}: {
  title: string;
  children: React.ReactNode;
  onCloseHref?: string;
  size?: "sm" | "md" | "lg";
}) {
  const router = useRouter();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function close() {
    if (onCloseHref) router.push(onCloseHref);
    else router.back();
  }

  const widths = { sm: "max-w-md", md: "max-w-2xl", lg: "max-w-4xl" } as const;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center pt-16 px-4 overflow-y-auto"
      onClick={close}
    >
      <div
        className={`card w-full ${widths[size]} my-8`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button onClick={close} className="btn btn-ghost px-2">
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
