"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function NavLink({
  href,
  label,
  icon,
  color,
}: {
  href: string;
  label: string;
  icon?: string;
  color?: string;
}) {
  const pathname = usePathname();
  const active = pathname === href || (href !== "/" && pathname.startsWith(href));

  return (
    <Link
      href={href}
      className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm transition-colors ${
        active ? "bg-accent/15 text-accent2 font-medium" : "text-slate-300 hover:bg-panel2"
      }`}
    >
      {color && (
        <span
          className="w-2 h-2 rounded-full shrink-0"
          style={{ background: color }}
          aria-hidden
        />
      )}
      {icon && <span className="w-4 text-center">{icon}</span>}
      <span className="truncate">{label}</span>
    </Link>
  );
}
