import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Source } from "@/lib/types";
import { ExternalLink } from "@/components/icons";

export function MarkdownMessage({ content, sources }: { content: string; sources?: Source[] }) {
  return (
    <div className="markdown-message">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ href, children }) => (
            <a href={href} target="_blank" rel="noreferrer">
              {children}
            </a>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
      {sources && sources.length > 0 && (
        <div className="message-sources">
          <span>Sources checked</span>
          <div>
            {sources.slice(0, 8).map((source) => (
              <a key={source.url} href={source.url} target="_blank" rel="noreferrer">
                {source.title} <ExternalLink size={12} />
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
