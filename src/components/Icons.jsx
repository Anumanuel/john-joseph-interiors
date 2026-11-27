/**
 * Brand mark: a tray ceiling seen in one-point perspective — an outer
 * frame, the recessed inner panel, and the four corner lines between them.
 */
export function LogoMark({ size = 22, className = '', strokeWidth = 1.6 }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect x="1.8" y="1.8" width="28.4" height="28.4" stroke="currentColor" strokeWidth={strokeWidth} />
      <rect x="10.5" y="10.5" width="11" height="11" stroke="currentColor" strokeWidth={strokeWidth} />
      <path d="M1.8 1.8 10.5 10.5M30.2 1.8 21.5 10.5M30.2 30.2 21.5 21.5M1.8 30.2 10.5 21.5" stroke="currentColor" strokeWidth={strokeWidth} />
    </svg>
  );
}

export function Wordmark({ className = '' }) {
  return (
    <span className={`wordmark ${className}`}>
      JOHN JOSEPH<span className="wordmark__dot">.</span>
    </span>
  );
}

export function Asterisk({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 40 40" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
        <path d="M20 4v32M4 20h32M8.7 8.7l22.6 22.6M31.3 8.7 8.7 31.3" />
      </g>
    </svg>
  );
}

export function WhatsAppIcon({ size = 18, className = '' }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M19.05 4.91A9.82 9.82 0 0 0 12.03 2C6.6 2 2.17 6.42 2.17 11.86c0 1.74.46 3.44 1.32 4.93L2.09 22l5.35-1.4a9.86 9.86 0 0 0 4.59 1.17h.01c5.43 0 9.86-4.42 9.86-9.86 0-2.63-1.03-5.11-2.85-7Zm-7.02 15.18h-.01a8.2 8.2 0 0 1-4.17-1.14l-.3-.18-3.18.83.85-3.1-.2-.32a8.17 8.17 0 0 1-1.26-4.37c0-4.52 3.68-8.2 8.21-8.2a8.2 8.2 0 0 1 8.2 8.21c0 4.52-3.68 8.27-8.14 8.27Zm4.5-6.15c-.25-.12-1.46-.72-1.69-.8-.23-.08-.39-.12-.56.12-.16.25-.64.8-.79.97-.14.16-.29.18-.54.06-.25-.12-1.04-.38-1.98-1.22-.73-.65-1.23-1.46-1.37-1.71-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.14.16-.25.25-.41.08-.16.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.42h-.48c-.16 0-.43.06-.66.31-.23.25-.86.84-.86 2.05 0 1.21.88 2.38 1 2.54.12.16 1.73 2.64 4.2 3.7.59.25 1.05.4 1.4.52.59.19 1.13.16 1.55.1.47-.07 1.46-.6 1.66-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.28Z" />
    </svg>
  );
}
