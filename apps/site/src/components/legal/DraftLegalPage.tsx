// Shared layout for the draft legal and security pages.
// DRAFT pending review by counsel (Jerry). Every <mark> is a fact not yet confirmed by the owner or counsel.
export function DraftLegalPage({ title, children }: { title: string; children: React.ReactNode }): JSX.Element {
  return (
    <div className="container-narrow py-20 md:py-28">
      <article className="space-y-6 text-text-secondary [&_h2]:pt-4 [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-text-primary [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6 [&_a]:text-primary [&_a]:underline">
        <h1 className="text-4xl font-bold text-text-primary">{title}</h1>
        <p className="rounded-lg border border-yellow-700 bg-yellow-950 p-4 text-sm text-yellow-200">
          <strong>Draft.</strong> This page is a draft pending review by counsel and is not yet final. Highlighted items
          are not yet confirmed.
        </p>
        <p>
          Effective date: <mark>to be set when this draft is approved</mark>
        </p>
        {children}
      </article>
    </div>
  );
}
