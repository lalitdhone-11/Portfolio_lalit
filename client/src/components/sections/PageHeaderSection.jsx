export function PageHeaderSection({ eyebrow, heading, subheading }) {
  return (
    <section className="border-b border-outline-variant/60 bg-surface-container-lowest/40">
      <div className="max-w-7xl mx-auto px-6 py-14 lg:py-16">
        {eyebrow && (
          <p className="font-mono text-label-sm uppercase tracking-wider text-primary mb-3">
            {eyebrow}
          </p>
        )}
        <h1 className="font-display text-display-lg-mobile md:text-display-md text-on-surface text-balance max-w-3xl">
          {heading}
        </h1>
        {subheading && (
          <p className="mt-4 text-body-lg text-on-surface-variant max-w-2xl text-pretty">
            {subheading}
          </p>
        )}
      </div>
    </section>
  );
}
