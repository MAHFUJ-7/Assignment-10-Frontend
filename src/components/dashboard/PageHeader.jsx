export default function PageHeader({ eyebrow, title, description, actions, children }) {
  return (
    <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
      <div className="min-w-0">
        {eyebrow && (
          <span className="eyebrow">
            <span className="h-1.5 w-1.5 rounded-full bg-coral" />
            {eyebrow}
          </span>
        )}
        <h1 className="mt-2.5 font-display text-3xl font-semibold tracking-[-0.025em] text-ink sm:text-[2.35rem]">
          {title}
        </h1>
        {description && (
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {(actions || children) && (
        <div className="flex flex-wrap items-center gap-2.5">{actions || children}</div>
      )}
    </div>
  );
}
