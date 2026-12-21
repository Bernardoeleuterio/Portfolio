export default function SectionTitle({ num, children }) {
  return (
    <h2 className="section-title reveal">
      <span className="mono accent">{num}.</span> {children}
      <span className="section-title__line" />
    </h2>
  );
}
