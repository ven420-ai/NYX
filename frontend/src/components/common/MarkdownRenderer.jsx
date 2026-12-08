function renderInlineFormatting(text) {
  const tokens = [];
  const regex = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match;
  let key = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      tokens.push(
        <strong key={key++} className="font-semibold text-[#211914]">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      tokens.push(
        <code
          key={key++}
          className="px-1.5 py-0.5 rounded bg-[#EAE1D4] text-[#49372B] font-mono text-[11px]"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      tokens.push(
        <em key={key++} className="italic text-[#49372B]">
          {token.slice(1, -1)}
        </em>
      );
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    tokens.push(text.slice(lastIndex));
  }

  return tokens;
}

export default function MarkdownRenderer({ content }) {
  if (!content || typeof content !== 'string') {
    return null;
  }

  const lines = content.split(/\r?\n/);
  const blocks = [];
  let idx = 0;

  while (idx < lines.length) {
    const rawLine = lines[idx];
    const trimmed = rawLine.trim();

    if (!trimmed) {
      idx += 1;
      continue;
    }

    if (/^[-*_]{3,}$/.test(trimmed)) {
      blocks.push(<hr key={blocks.length} className="border-[#E5DCCE] my-4" />);
      idx += 1;
      continue;
    }

    if (trimmed.startsWith('### ')) {
      blocks.push(
        <h4
          key={blocks.length}
          className="text-sm font-semibold text-[#30251E] mt-4 mb-1.5 tracking-tight"
        >
          {renderInlineFormatting(trimmed.slice(4))}
        </h4>
      );
      idx += 1;
      continue;
    }

    if (trimmed.startsWith('## ')) {
      blocks.push(
        <h3
          key={blocks.length}
          className="text-base font-semibold text-[#211914] mt-5 mb-2 pb-1.5 border-b border-[#E5DCCE]"
        >
          {renderInlineFormatting(trimmed.slice(3))}
        </h3>
      );
      idx += 1;
      continue;
    }

    if (trimmed.startsWith('# ')) {
      blocks.push(
        <h2
          key={blocks.length}
          className="text-lg font-semibold text-[#211914] mt-4 mb-2"
        >
          {renderInlineFormatting(trimmed.slice(2))}
        </h2>
      );
      idx += 1;
      continue;
    }

    if (trimmed.startsWith('> ')) {
      blocks.push(
        <blockquote
          key={blocks.length}
          className="border-l-2 border-[#C3A16A] pl-3.5 py-1 my-2.5 text-xs sm:text-sm text-[#49372B] bg-[#F5F0E8]/60 rounded-r-lg"
        >
          {renderInlineFormatting(trimmed.slice(2))}
        </blockquote>
      );
      idx += 1;
      continue;
    }

    // Markdown table block
    if (trimmed.includes('|') && idx + 1 < lines.length && lines[idx + 1].includes('---')) {
      const headers = trimmed
        .split('|')
        .map((c) => c.trim())
        .filter(Boolean);
      idx += 2;
      const rows = [];
      while (idx < lines.length && lines[idx].trim().includes('|')) {
        const cols = lines[idx]
          .trim()
          .split('|')
          .map((c) => c.trim())
          .filter(Boolean);
        if (cols.length) rows.push(cols);
        idx += 1;
      }
      blocks.push(
        <div key={blocks.length} className="overflow-x-auto my-3 border border-[#E5DCCE] rounded-xl">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F5F0E8] text-[#49372B] border-b border-[#E5DCCE]">
              <tr>
                {headers.map((h, i) => (
                  <th key={i} className="px-3 py-2 font-semibold">
                    {renderInlineFormatting(h)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5DCCE]/70">
              {rows.map((row, rIdx) => (
                <tr key={rIdx} className="bg-[#FFFDF9]">
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="px-3 py-2 text-[#49372B]">
                      {renderInlineFormatting(cell)}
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
    if (/^[-*+]\s+/.test(trimmed)) {
      const items = [];
      while (idx < lines.length && /^[-*+]\s+/.test(lines[idx].trim())) {
        items.push(lines[idx].trim().replace(/^[-*+]\s+/, ''));
        idx += 1;
      }
      blocks.push(
        <ul key={blocks.length} className="space-y-1.5 my-2.5 pl-1">
          {items.map((item, i) => (
            <li key={i} className="flex items-start gap-2.5 text-xs sm:text-[13px] text-[#49372B] leading-relaxed">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C3A16A] mt-2 shrink-0" />
              <span>{renderInlineFormatting(item)}</span>
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items = [];
      while (idx < lines.length && /^\d+\.\s+/.test(lines[idx].trim())) {
        items.push(lines[idx].trim().replace(/^\d+\.\s+/, ''));
        idx += 1;
      }
      blocks.push(
        <ol key={blocks.length} className="space-y-1.5 my-2.5 pl-1">
          {items.map((item, i) => (
            <li key={i} className="flex items-start gap-2.5 text-xs sm:text-[13px] text-[#49372B] leading-relaxed">
              <span className="w-5 h-5 rounded-full bg-[#E9D8B8]/70 text-[#30251E] text-[11px] font-semibold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                {i + 1}
              </span>
              <span>{renderInlineFormatting(item)}</span>
            </li>
          ))}
        </ol>
      );
      continue;
    }

    blocks.push(
      <p key={blocks.length} className="text-xs sm:text-[13px] text-[#49372B] leading-relaxed my-2">
        {renderInlineFormatting(trimmed)}
      </p>
    );
    idx += 1;
  }

  return <div className="space-y-1">{blocks}</div>;
}
