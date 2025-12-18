"use client";
import React from 'react';

type Section = {
  id: string;
  pageId?: string;
  type: string;
  order?: number;
  props?: any;
};

function Hero({ props }: { props: any }) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-r from-sky-50 to-white py-20">
      <div className="mx-auto max-w-7xl px-4 text-center">
        <h1 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">{props?.headline || 'Hero Headline'}</h1>
        {props?.sub && <p className="mt-4 text-gray-600">{props.sub}</p>}
        {props?.cta && (
          <div className="mt-6">
            <a className="inline-block rounded-md bg-blue-600 px-5 py-2 text-white shadow hover:bg-blue-700" href={props.ctaLink || '#'}>{props.cta}</a>
          </div>
        )}
      </div>
    </section>
  );
}

function Heading({ props }: { props: any }) {
  return (
    <section className="py-8">
      <div className="mx-auto max-w-7xl px-4">
        <h2 className="text-2xl font-semibold text-gray-900">{props?.text}</h2>
      </div>
    </section>
  );
}

function Paragraph({ props }: { props: any }) {
  return (
    <section className="py-6">
      <div className="mx-auto max-w-5xl px-4 text-gray-700">
        <p className="prose prose-lg">{props?.text}</p>
      </div>
    </section>
  );
}

function ImageSection({ props }: { props: any }) {
  return (
    <section className="py-6">
      <div className="mx-auto max-w-5xl px-4">
        <img src={props?.src} alt={props?.alt || ''} className="mx-auto rounded-lg shadow" />
      </div>
    </section>
  );
}

function TwoColumn({ props }: { props: any }) {
  return (
    <section className="py-8">
      <div className="mx-auto max-w-7xl px-4 grid gap-6 md:grid-cols-2">
        <div className="text-gray-700">{props?.left}</div>
        <div className="text-gray-700">{props?.right}</div>
      </div>
    </section>
  );
}

function Spacer({ props }: { props: any }) {
  const h = props?.height || 24;
  return <div style={{ height: `${h}px` }} />;
}

function TestimonialsMarquee({ props }: { props: any }) {
  const items = props?.items || [];
  return (
    <section className="py-10 bg-gray-50">
      <div className="mx-auto max-w-7xl px-4">
        <div className="overflow-hidden">
          <div className="flex animate-marquee gap-6">
            {items.map((it: any, idx: number) => (
              <blockquote key={idx} className="min-w-[300px] rounded-lg bg-white p-6 shadow">
                <p className="text-gray-700">{it.quote}</p>
                <footer className="mt-4 text-sm text-gray-500">— {it.author}</footer>
              </blockquote>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function SectionRenderer({ section }: { section: Section }) {
  const { type, props } = section;

  switch (type) {
    case 'hero':
      return <Hero props={props} />;
    case 'heading':
      return <Heading props={props} />;
    case 'paragraph':
      return <Paragraph props={props} />;
    case 'image':
      return <ImageSection props={props} />;
    case 'twoColumn':
      return <TwoColumn props={props} />;
    case 'spacer':
      return <Spacer props={props} />;
    case 'testimonialsMarquee':
      return <TestimonialsMarquee props={props} />;
    default:
      return null;
  }
}
