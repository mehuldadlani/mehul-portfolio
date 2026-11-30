export function SectionHead({
  id,
  title,
  dek,
}: {
  id: string;
  title: React.ReactNode;
  dek?: React.ReactNode;
}) {
  return (
    <header className="sec-head">
      <h2 id={id} className="sec-title">
        <span className="line-reveal">{title}</span>
      </h2>
      {dek ? <p className="sec-dek">{dek}</p> : null}
    </header>
  );
}
