import { useState, type ReactNode } from "react";
import { Check, Copy } from "lucide-react";

function CopyButton({
  text,
  label = "Copy",
  copiedLabel = "Copied",
}: {
  text: string;
  label?: string;
  copiedLabel?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  }

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-white/15 bg-black/70 px-2.5 py-1 text-[11px] uppercase text-white/80 transition hover:border-(--accent-green)/60 hover:text-(--accent-green)"
    >
      {copied ? (
        <Check size={12} className="text-(--accent-green)" />
      ) : (
        <Copy size={12} />
      )}
      <span>{copied ? copiedLabel : label}</span>
    </button>
  );
}

function renderInline(text: string): ReactNode[] {
  const tokens: ReactNode[] = [];
  const regex = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\[([^\]]+)\]\((https?:\/\/[^\s)]+)\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith("`")) {
      tokens.push(
        <code
          key={keyIdx++}
          className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[0.9em] text-(--accent-green)"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith("**")) {
      tokens.push(
        <strong key={keyIdx++} className="font-bold text-white">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith("*")) {
      tokens.push(
        <em key={keyIdx++} className="italic text-white/95">
          {token.slice(1, -1)}
        </em>
      );
    } else if (match[2] && match[3]) {
      tokens.push(
        <a
          key={keyIdx++}
          href={match[3]}
          target="_blank"
          rel="noopener noreferrer"
          className="text-(--accent-green) underline underline-offset-4 hover:opacity-80"
        >
          {match[2]}
        </a>
      );
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    tokens.push(text.slice(lastIndex));
  }
  return tokens;
}

export default function MarkdownContent({
  markdown,
  className = "",
  lang = "en",
}: {
  markdown: string;
  className?: string;
  lang?: "en" | "es";
}) {
  const copyCodeLabel = lang === "es" ? "Copiar código" : "Copy code";
  const copyPromptLabel = lang === "es" ? "Copiar prompt" : "Copy prompt";
  const copiedLabel = lang === "es" ? "Copiado" : "Copied";
  const promptBadge = lang === "es" ? "Prompt / Nota" : "Prompt / Note";
  const lines = (markdown || "").replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let i = 0;
  let key = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Skip blank lines
    if (!line.trim()) {
      i++;
      continue;
    }

    // Fenced code block (with Copy button)
    if (line.trim().startsWith("```")) {
      const lang = line.trim().slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++; // consume closing ```
      const codeText = codeLines.join("\n");
      blocks.push(
        <div
          key={key++}
          className="my-4 overflow-hidden rounded-xl border border-white/15 bg-[#060606]"
        >
          <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.03] px-3.5 py-2">
            <span className="font-mono text-[11px] uppercase text-white/50">
              {lang || "terminal"}
            </span>
            <CopyButton
              text={codeText}
              label={copyCodeLabel}
              copiedLabel={copiedLabel}
            />
          </div>
          <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed text-white/90">
            <code>{codeText}</code>
          </pre>
        </div>
      );
      continue;
    }

    // Headings (# / ## / ###)
    const headingMatch = line.match(/^(#{1,3})\s+(.*)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const content = headingMatch[2];
      const cls =
        level === 1
          ? "mt-6 mb-2 text-[22px] font-bold uppercase text-white"
          : level === 2
            ? "mt-6 mb-2 text-[18px] font-bold uppercase text-(--accent-green)"
            : "mt-4 mb-1.5 text-[15px] font-bold uppercase text-white";
      blocks.push(
        <h3 key={key++} className={cls}>
          {renderInline(content)}
        </h3>
      );
      i++;
      continue;
    }

    // Blockquote (Claude Code prompts use `> *...*`)
    if (line.trim().startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i++;
      }
      const rawPrompt = quoteLines
        .join("\n")
        .replace(/^\*(.*)\*$/s, "$1")
        .trim();
      blocks.push(
        <blockquote
          key={key++}
          className="my-4 rounded-xl border border-(--accent-green)/25 border-l-2 border-l-(--accent-green) bg-[#0c1407] px-4 py-3.5"
        >
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-(--accent-green)">
              {promptBadge}
            </span>
            <CopyButton
              text={rawPrompt}
              label={copyPromptLabel}
              copiedLabel={copiedLabel}
            />
          </div>
          <div className="font-redhat flex flex-col gap-2 text-[14px] leading-relaxed text-white/95 md:text-[15px]">
            {quoteLines.map((ql, idx) => (
              <p key={idx}>{renderInline(ql)}</p>
            ))}
          </div>
        </blockquote>
      );
      continue;
    }

    // Pipe table
    if (
      line.trim().startsWith("|") &&
      i + 1 < lines.length &&
      lines[i + 1].trim().startsWith("|") &&
      lines[i + 1].includes("---")
    ) {
      const headerCells = line
        .trim()
        .replace(/^\||\|$/g, "")
        .split("|")
        .map((c) => c.trim());
      i += 2; // skip header & separator
      const bodyRows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        bodyRows.push(
          lines[i]
            .trim()
            .replace(/^\||\|$/g, "")
            .split("|")
            .map((c) => c.trim())
        );
        i++;
      }
      blocks.push(
        <div
          key={key++}
          className="my-4 overflow-x-auto rounded-xl border border-white/15 bg-black/60"
        >
          <table className="w-full border-collapse text-left text-[13px] md:text-[14px]">
            <thead>
              <tr className="border-b border-white/15 bg-white/[0.04]">
                {headerCells.map((cell, ci) => (
                  <th
                    key={ci}
                    className="px-4 py-2.5 text-[11px] font-bold uppercase text-(--accent-green)"
                  >
                    {renderInline(cell)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {bodyRows.map((row, ri) => (
                <tr key={ri} className="border-b border-white/5 last:border-0">
                  {row.map((cell, ci) => (
                    <td
                      key={ci}
                      className="font-redhat px-4 py-2.5 align-top text-white/85"
                    >
                      {renderInline(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Unordered list
    if (/^[-*]\s+/.test(line.trim())) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ""));
        i++;
      }
      blocks.push(
        <ul
          key={key++}
          className="font-redhat my-3 flex list-disc flex-col gap-2 pl-5 text-[15px] leading-relaxed text-white/90 md:text-[16px]"
        >
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(line.trim())) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i++;
      }
      blocks.push(
        <ol
          key={key++}
          className="font-redhat my-3 flex list-decimal flex-col gap-2 pl-5 text-[15px] leading-relaxed text-white/90 md:text-[16px]"
        >
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ol>
      );
      continue;
    }

    // Plain paragraph (collect contiguous non-special lines)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trim().startsWith("```") &&
      !lines[i].trim().startsWith(">") &&
      !lines[i].trim().startsWith("|") &&
      !/^#{1,3}\s+/.test(lines[i].trim()) &&
      !/^[-*]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    blocks.push(
      <p
        key={key++}
        className="font-redhat my-3 text-[15px] leading-[1.8] text-white/90 md:text-[16px]"
      >
        {renderInline(paraLines.join(" "))}
      </p>
    );
  }

  return <div className={className}>{blocks}</div>;
}
