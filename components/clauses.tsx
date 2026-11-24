export default function Clauses({ text }: { text: string }) {
  return text.split(/(?<=，)/).map((s, i) => (
    <span key={i} className="lg:whitespace-nowrap">
      {s}
    </span>
  ));
}
