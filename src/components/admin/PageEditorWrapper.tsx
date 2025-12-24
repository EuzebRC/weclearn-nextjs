"use client";
import React from 'react';
import dynamic from 'next/dynamic';

const PageEditorNoSSR = dynamic(() => import('./PageEditorClient'), {
  ssr: false,
  loading: () => <div>Loading editor...</div>,
});

export default function PageEditorWrapper({ id }: { id: string }) {
  return <PageEditorNoSSR id={id} />;
}
