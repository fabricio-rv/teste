import type { ReactNode } from "react";

interface PageHeaderProps {
  category: string;
  title: string;
  description: string;
  action?: {
    label: string;
    href: string;
    icon?: ReactNode;
  };
  backButton?: {
    label: string;
    href: string;
  };
}

export function PageHeader({ category, title, description, action, backButton }: PageHeaderProps) {
  return (
    <section className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between mt-6">
      <div>
        <span className="text-xs font-semibold uppercase tracking-wide text-secondary">
          {category}
        </span>
        <h1 className="mt-1 text-3xl font-semibold text-fg lg:text-4xl">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{description}</p>
      </div>

      {(action || backButton) && (
        <div className="flex gap-3">
          {backButton && (
            <a
              href={backButton.href}
              className="inline-flex items-center gap-2 rounded-2xl border border-muted/60 px-6 py-3 text-sm font-semibold text-fg transition-all hover:border-primary hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
              >
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
              {backButton.label}
            </a>
          )}

          {action && (
            <a
              href={action.href}
              className="inline-flex items-center gap-2 rounded-2xl bg-primary px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-primary/90 hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
            >
              {action.icon || (
                <svg
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  viewBox="0 0 24 24"
                >
                  <path d="M12 5v14M5 12h14" />
                </svg>
              )}
              {action.label}
            </a>
          )}
        </div>
      )}
    </section>
  );
}
