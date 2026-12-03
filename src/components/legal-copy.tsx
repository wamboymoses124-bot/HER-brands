import { Fragment, type ReactNode } from "react";

function inline(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g);
  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      return (
        <a key={index} href={link[2]} className="underline">
          {link[1]}
        </a>
      );
    }
    return <Fragment key={index}>{part}</Fragment>;
  });
}

function table(rows: string[][]) {
  const [head, ...body] = rows.filter((row) => row.some((cell) => cell.replace(/-/g, "").trim()));
  if (!head) return null;
  return (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr>
            {head.map((cell, index) => (
              <th key={`${cell}-${index}`} className="border-b border-[var(--line)] px-2 py-2 font-medium">
                {inline(cell)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {body.map((row) => (
            <tr key={row.join("|")}>
              {row.map((cell, index) => (
                <td key={`${cell}-${index}`} className="border-b border-[var(--line)] px-2 py-2 align-top">
                  {inline(cell)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function cells(line: string) {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

export function LegalCopy({ markdown }: { markdown: string }) {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let index = 0;
  let key = 0;
  while (index < lines.length) {
    const line = lines[index];
    if (!line.trim()) {
      index += 1;
      continue;
    }
    if (line.startsWith("|")) {
      const rows: string[][] = [];
      while (index < lines.length && lines[index].startsWith("|")) {
        if (!/^\|\s*-+/.test(lines[index])) rows.push(cells(lines[index]));
        index += 1;
      }
      blocks.push(<Fragment key={key}>{table(rows)}</Fragment>);
      key += 1;
      continue;
    }
    if (line.startsWith(">")) {
      const quote: string[] = [];
      while (index < lines.length && (lines[index].startsWith(">") || lines[index].trim() === "")) {
        if (lines[index].trim() === "") break;
        quote.push(lines[index].replace(/^>\s?/, ""));
        index += 1;
      }
      blocks.push(
        <blockquote key={key} className="mt-4 border-l-2 border-[var(--gold)] pl-4 text-sm">
          {quote.map((item) => (
            <p key={item} className="mt-2">
              {inline(item)}
            </p>
          ))}
        </blockquote>,
      );
      key += 1;
      continue;
    }
    if (line.startsWith("### ")) {
      blocks.push(
        <h3 key={key} className="mt-6 font-serif text-2xl">
          {inline(line.slice(4))}
        </h3>,
      );
      key += 1;
      index += 1;
      continue;
    }
    if (line.startsWith("## ")) {
      blocks.push(
        <h2 key={key} className="mt-8 font-serif text-3xl">
          {inline(line.slice(3))}
        </h2>,
      );
      key += 1;
      index += 1;
      continue;
    }
    if (line.startsWith("- ") || /^\d+\. /.test(line)) {
      const items: string[] = [];
      const ordered = /^\d+\. /.test(line);
      while (index < lines.length && (lines[index].startsWith("- ") || /^\d+\. /.test(lines[index]))) {
        items.push(lines[index].replace(/^- /, "").replace(/^\d+\. /, ""));
        index += 1;
      }
      const List = ordered ? "ol" : "ul";
      blocks.push(
        <List key={key} className={`mt-3 grid gap-2 pl-5 text-sm ${ordered ? "list-decimal" : "list-disc"}`}>
          {items.map((item) => (
            <li key={item}>{inline(item)}</li>
          ))}
        </List>,
      );
      key += 1;
      continue;
    }
    const paragraph = [line];
    index += 1;
    while (index < lines.length && lines[index].trim() && !/^#{2,3} |^[-] |^\d+\. |^\||^>/.test(lines[index])) {
      paragraph.push(lines[index]);
      index += 1;
    }
    const text = paragraph.join(" ");
    const lead = text.startsWith("Company &") || text.startsWith("Website ") || text.startsWith("Privacy ") || text.startsWith("Cookie ") || text.startsWith("Returns ") || text.startsWith("Delivery ") || text.startsWith("Personalised ") || text.startsWith("Digital ") || text.startsWith("Her Brands Membership") || text.startsWith("Product Safety") || text.startsWith("Limited Edition");
    blocks.push(
      <p key={key} className={`mt-4 text-sm leading-7 ${lead ? "font-serif text-2xl" : ""}`}>
        {inline(text)}
      </p>,
    );
    key += 1;
  }
  return <div>{blocks}</div>;
}
