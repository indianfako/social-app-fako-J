import ReactMarkdown from 'react-markdown';
import WatermarkedImage from './WatermarkedImage';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Copy, Check } from 'lucide-react';
import { useState } from 'react';

function CodeBlock({ inline, className, children, ...props }) {
  const [copied, setCopied] = useState(false);
  const match = /language-(\w+)/.exec(className || '');
  const codeString = String(children).replace(/\n$/, '');

  const copy = () => {
    navigator.clipboard.writeText(codeString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!inline && match) {
    return (
      <div className="relative group my-3">
        <button
          onClick={copy}
          className="absolute right-2 top-2 p-2 bg-slate-800 hover:bg-slate-700 rounded border border-cyan-900/50 transition-all opacity-0 group-hover:opacity-100"
        >
          {copied ? <Check size={14} className="text-green-400" /> : <Copy size={14} className="text-cyan-400" />}
        </button>
        <SyntaxHighlighter
          style={vscDarkPlus}
          language={match[1]}
          PreTag="div"
          customStyle={{ margin: 0, borderRadius: '0.5rem', border: '1px solid rgba(6,182,212,0.3)', background: 'rgba(15,23,42,0.8)' }}
          {...props}
        >
          {codeString}
        </SyntaxHighlighter>
      </div>
    );
  }

  return (
    <code className="px-1.5 py-0.5 bg-cyan-900/30 text-cyan-300 rounded text-xs border border-cyan-800/50" {...props}>
      {children}
    </code>
  );
}

export default function MarkdownMessage({ content }) {
  return (
    <ReactMarkdown
      className="text-sm text-slate-200 leading-relaxed prose prose-invert max-w-none"
      components={{
        code: CodeBlock,
        img: ({ src, alt }) => (
          <div className="my-2">
            <WatermarkedImage src={src} alt={alt} />
          </div>
        ),
        a: ({ children, href }) => (
          <a href={href} target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:text-cyan-300 underline">
            {children}
          </a>
        ),
        h1: ({ children }) => <h1 className="text-xl font-bold text-white mt-4 mb-2">{children}</h1>,
        h2: ({ children }) => <h2 className="text-lg font-bold text-white mt-3 mb-2">{children}</h2>,
        h3: ({ children }) => <h3 className="text-base font-bold text-cyan-400 mt-2 mb-1">{children}</h3>,
        ul: ({ children }) => <ul className="list-disc list-inside my-2 space-y-1">{children}</ul>,
        ol: ({ children }) => <ol className="list-decimal list-inside my-2 space-y-1">{children}</ol>,
        blockquote: ({ children }) => (
          <blockquote className="border-l-2 border-purple-500 pl-4 my-2 italic text-slate-400">
            {children}
          </blockquote>
        ),
      }}
    >
      {content}
    </ReactMarkdown>
  );
}