import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';

interface IFramePreviewProps {
  children: React.ReactNode;
  title?: string;
  className?: string;
  style?: React.CSSProperties;
}

export function IFramePreview({ children, title = 'Website Preview', className, style }: IFramePreviewProps) {
  const [contentRef, setContentRef] = useState<HTMLIFrameElement | null>(null);
  const mountNode = contentRef?.contentWindow?.document?.body;

  useEffect(() => {
    if (!contentRef) return;
    const doc = contentRef.contentDocument;
    if (!doc) return;

    // Set height/width of html and body inside iframe to be full-height and scrollable
    doc.documentElement.style.height = '100%';
    doc.documentElement.style.scrollBehavior = 'smooth';
    doc.body.style.height = '100%';
    doc.body.style.margin = '0';
    doc.body.className = 'bg-white text-slate-950 font-sans antialiased';

    // Copy all style elements and link elements from parent document head
    const copyStyles = () => {
      // Avoid duplicate copy by removing previously copied styles
      const oldStyles = doc.head.querySelectorAll('[data-copied-style]');
      oldStyles.forEach(el => el.remove());

      const parentStyles = document.querySelectorAll('style, link[rel="stylesheet"]');
      parentStyles.forEach(styleNode => {
        const clone = styleNode.cloneNode(true) as HTMLElement;
        clone.setAttribute('data-copied-style', 'true');
        doc.head.appendChild(clone);
      });
    };

    copyStyles();

    // Set up observer in case styles are dynamically injected or changed
    const observer = new MutationObserver(() => {
      copyStyles();
    });

    observer.observe(document.head, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
    };
  }, [contentRef]);

  return (
    <iframe
      title={title}
      ref={setContentRef}
      className={className}
      style={{
        width: '100%',
        height: '100%',
        border: 'none',
        display: 'block',
        ...style
      }}
    >
      {mountNode && createPortal(children, mountNode)}
    </iframe>
  );
}
