/* Section heading: big display word, a 2px rule, an optional aside. */
export function SectionHead({ title, aside }: { title: string; aside?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-2 border-b-2 border-fg pb-4 lg:mb-12">
      <h2 className="display sect-title">{title}</h2>
      {aside && <p className="meta max-w-[46ch] text-muted">{aside}</p>}
    </div>
  );
}
