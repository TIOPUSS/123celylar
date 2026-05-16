import Link from "next/link";

export default function PageHeader({
  title,
  subtitle,
  actions,
  breadcrumbs,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  breadcrumbs?: { label: string; href?: string }[];
}) {
  return (
    <div className="mb-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
      <div>
        {breadcrumbs && breadcrumbs.length > 0 && (
          <div className="text-xs text-muted mb-1">
            {breadcrumbs.map((b, i) => (
              <span key={i}>
                {b.href ? (
                  <Link href={b.href} className="hover:text-accent2">
                    {b.label}
                  </Link>
                ) : (
                  b.label
                )}
                {i < breadcrumbs.length - 1 && <span className="mx-1.5">/</span>}
              </span>
            ))}
          </div>
        )}
        <h1 className="text-2xl font-bold">{title}</h1>
        {subtitle && <p className="text-sm text-muted mt-1">{subtitle}</p>}
      </div>
      {actions && <div className="flex gap-2 flex-wrap">{actions}</div>}
    </div>
  );
}
