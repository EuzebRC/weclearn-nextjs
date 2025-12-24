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
  const pyClass = props?.padding === 'large' ? 'py-20' : props?.padding === 'medium' ? 'py-12' : props?.padding === 'small' ? 'py-6' : 'py-20';
  const maxW = props?.maxWidth === 'narrow' ? 'max-w-3xl' : props?.maxWidth === 'medium' ? 'max-w-5xl' : props?.maxWidth === 'wide' ? 'max-w-7xl' : 'max-w-7xl';

  const wrapperStyle: React.CSSProperties = {};
  // keep background handling simple: accept a raw gradient string or a solid bgColor
  if (props?.bgGradient) {
    wrapperStyle.backgroundImage = props.bgGradient;
  } else if (props?.bgColor) {
    wrapperStyle.backgroundColor = props.bgColor;
  }

  const primaryBtnStyle: React.CSSProperties = {};
  if (props?.primaryBtnBg) primaryBtnStyle.backgroundColor = props.primaryBtnBg;
  if (props?.primaryBtnColor) primaryBtnStyle.color = props.primaryBtnColor;
  // padding from inspector (top right bottom left)
  if (typeof props?.primaryBtnPaddingTop !== 'undefined' || typeof props?.primaryBtnPaddingRight !== 'undefined' || typeof props?.primaryBtnPaddingBottom !== 'undefined' || typeof props?.primaryBtnPaddingLeft !== 'undefined') {
    const t = typeof props?.primaryBtnPaddingTop === 'number' ? `${props.primaryBtnPaddingTop}px` : (props?.primaryBtnPaddingTop ?? '');
    const r = typeof props?.primaryBtnPaddingRight === 'number' ? `${props.primaryBtnPaddingRight}px` : (props?.primaryBtnPaddingRight ?? '');
    const b = typeof props?.primaryBtnPaddingBottom === 'number' ? `${props.primaryBtnPaddingBottom}px` : (props?.primaryBtnPaddingBottom ?? '');
    const l = typeof props?.primaryBtnPaddingLeft === 'number' ? `${props.primaryBtnPaddingLeft}px` : (props?.primaryBtnPaddingLeft ?? '');
    primaryBtnStyle.padding = `${t || '10px'} ${r || '20px'} ${b || '10px'} ${l || '20px'}`;
  }
  if (typeof props?.primaryBtnBorderWidth !== 'undefined' && props.primaryBtnBorderWidth > 0) primaryBtnStyle.border = `${props.primaryBtnBorderWidth}px solid ${props.primaryBtnBorderColor || '#0b72b8'}`;
  if (typeof props?.primaryBtnBorderRadius !== 'undefined') primaryBtnStyle.borderRadius = `${props.primaryBtnBorderRadius}px`;

  return (
    <section className={`relative overflow-hidden ${pyClass}`} style={wrapperStyle}>
      <div className={`mx-auto ${maxW} px-4`}>
        <div className="grid gap-8 md:grid-cols-2 items-center">
          {props?.showText !== false && (
            <div>
              {props?.badge && (() => {
                const badgeStyle: React.CSSProperties = {
                  backgroundColor: props.badgeBg ?? '#00b0f056',
                  padding: props.badgePadding ?? '10px',
                  color: props.badgeColor ?? 'var(--main-color)',
                  border: typeof props?.badgeBorderWidth !== 'undefined' ? `${props.badgeBorderWidth}px solid ${props.badgeBorderColor || '#00b0f0'}` : `2px solid ${props.badgeBorderColor || '#00b0f0'}`,
                  borderRadius: typeof props?.badgeBorderRadius !== 'undefined' ? `${props.badgeBorderRadius}px` : '20px',
                  display: 'inline-block',
                  marginBottom: '12px',
                  fontSize: '13px',
                  fontWeight: 700,
                };
                return <div style={badgeStyle}>{props.badge}</div>;
              })()}
              <h1 className="text-3xl font-extrabold sm:text-4xl whitespace-pre-line">{props?.title || 'Hero Headline'}</h1>
              {props?.subtitle && <p className="mt-4 whitespace-pre-line">{props.subtitle}</p>}
              <div className="mt-6 flex flex-wrap gap-3">
                {props?.primaryCtaText && <a className="inline-block" style={{ ...(primaryBtnStyle as any), textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '8px' }} href={props.primaryCtaHref || '#'}>{props.primaryCtaText}</a>}
                {props?.secondaryCtaText && (() => {
                  const secondaryBtnStyle: React.CSSProperties = {};
                  if (props?.secondaryBtnBg) secondaryBtnStyle.backgroundColor = props.secondaryBtnBg;
                  if (props?.secondaryBtnColor) secondaryBtnStyle.color = props.secondaryBtnColor;
                  if (typeof props?.secondaryBtnPaddingTop !== 'undefined' || typeof props?.secondaryBtnPaddingRight !== 'undefined' || typeof props?.secondaryBtnPaddingBottom !== 'undefined' || typeof props?.secondaryBtnPaddingLeft !== 'undefined') {
                    const st = typeof props?.secondaryBtnPaddingTop === 'number' ? `${props.secondaryBtnPaddingTop}px` : (props?.secondaryBtnPaddingTop ?? '');
                    const sr = typeof props?.secondaryBtnPaddingRight === 'number' ? `${props.secondaryBtnPaddingRight}px` : (props?.secondaryBtnPaddingRight ?? '');
                    const sb = typeof props?.secondaryBtnPaddingBottom === 'number' ? `${props.secondaryBtnPaddingBottom}px` : (props?.secondaryBtnPaddingBottom ?? '');
                    const sl = typeof props?.secondaryBtnPaddingLeft === 'number' ? `${props.secondaryBtnPaddingLeft}px` : (props?.secondaryBtnPaddingLeft ?? '');
                    secondaryBtnStyle.padding = `${st || '10px'} ${sr || '18px'} ${sb || '10px'} ${sl || '18px'}`;
                  }
                  if (typeof props?.secondaryBtnBorderWidth !== 'undefined' && props.secondaryBtnBorderWidth > 0) secondaryBtnStyle.border = `${props.secondaryBtnBorderWidth}px solid ${props.secondaryBtnBorderColor || '#e5e7eb'}`;
                  if (typeof props?.secondaryBtnBorderRadius !== 'undefined') secondaryBtnStyle.borderRadius = `${props.secondaryBtnBorderRadius}px`;
                  return <a className="inline-block" style={{ ...(secondaryBtnStyle as any), textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '8px' }} href={props.secondaryCtaHref || '#'}>{props.secondaryCtaText}</a>;
                })()}
              </div>
            </div>
          )}
          <div className="space-y-4">
            {props?.showImage !== false && props?.imageSrc && (
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                  {
                    (() => {
                      const imgStyle: React.CSSProperties = { objectFit: 'cover', display: 'block' };
                      // if width/height specified use them, otherwise fill the container width
                      if (typeof props?.imageWidth === 'number') imgStyle.width = `${props.imageWidth}px`;
                      else if (props?.imageWidth) imgStyle.width = props.imageWidth;
                      else imgStyle.width = '100%';
                      if (typeof props?.imageHeight === 'number') imgStyle.height = `${props.imageHeight}px`;
                      else if (props?.imageHeight) imgStyle.height = props.imageHeight;
                      else imgStyle.height = 'auto';
                      if (typeof props?.imageBorderRadius !== 'undefined') imgStyle.borderRadius = `${props.imageBorderRadius}px`;
                      if (typeof props?.imageBorderWidth !== 'undefined' && props.imageBorderWidth > 0) imgStyle.border = `${props.imageBorderWidth}px solid ${props.imageBorderColor || '#e5e7eb'}`;
                      if (props?.imageBoxShadow) imgStyle.boxShadow = props.imageBoxShadow;
                      return <img src={props.imageSrc} alt={props.imageAlt || ''} style={imgStyle} />;
                    })()
                  }
                </div>
              )}
            {props?.showImage !== false && props?.stats && (
              <div className="grid grid-cols-3 gap-3">
                {props.stats.map((s: any, idx: number) => (
                  <div key={idx} className="text-center">
                    <div className="text-xl font-bold">{s.value}</div>
                    <div className="text-xs text-slate-600">{s.label}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function Heading({ props, editable, onEdit }: { props: any; editable?: boolean; onEdit?: (p: any) => void }) {
  const ref = React.useRef<HTMLHeadingElement | null>(null);
  const bgClass = props?.bg === 'white' ? 'bg-white' : props?.bg === 'gray' ? 'bg-gray-50' : '';
  const pyClass = props?.padding === 'large' ? 'py-12' : props?.padding === 'medium' ? 'py-8' : props?.padding === 'small' ? 'py-4' : 'py-8';
  const maxW = props?.maxWidth === 'narrow' ? 'max-w-3xl' : props?.maxWidth === 'medium' ? 'max-w-5xl' : props?.maxWidth === 'wide' ? 'max-w-7xl' : 'max-w-7xl';
  const textAlign = props?.align === 'center' ? 'text-center' : props?.align === 'right' ? 'text-right' : 'text-left';
  const [hovered, setHovered] = React.useState(false);
  const style: React.CSSProperties = {};
  if (props?.textColor) style.color = hovered && props?.hoverTextColor ? props.hoverTextColor : props.textColor;
  if (props?.bgColor) style.backgroundColor = hovered && props?.hoverBgColor ? props.hoverBgColor : props.bgColor;
  if (props?.borderRadius || props?.borderRadius === 0) style.borderRadius = (props.borderRadius ?? 0) + 'px';
  if (props?.borderWidth) style.border = `${props.borderWidth}px solid ${props.borderColor || '#e5e7eb'}`;
  if (typeof props?.fontSizePx !== 'undefined' && props.fontSizePx !== null) style.fontSize = `${props.fontSizePx}px`;
  else if (props?.fontSize) style.fontSize = props.fontSize === 'small' ? '1rem' : props.fontSize === 'large' ? '1.6rem' : '1.25rem';
  if (props?.fontFamily) style.fontFamily = props.fontFamily;
  if (props?.margin) style.margin = props.margin;
  if (props?.paddingPx || props?.paddingPx === 0) style.padding = `${props.paddingPx ?? 0}px`;
  else if (props?.advPadding) style.padding = props.advPadding;
  if (props?.transition) style.transition = props.transition;
  // animation: when a named animation is provided along with duration, apply it
  if (props?.animation && (typeof props?.animationDurationSec === 'number' ? props.animationDurationSec > 0 : Number(props?.animationDurationSec) > 0)) {
    const dur = Number(props.animationDurationSec || 0);
    style.animation = `${props.animation} ${dur}s ease-in-out`;
  }
  // animation: allow a simple named animation + duration in seconds
  if (props?.animation && props?.animation !== 'none' && (typeof props?.animationDurationSec === 'number' && props.animationDurationSec > 0)) {
    // map a small set of animation names to CSS keyframe shorthand (assume keyframes exist in global css)
    const name = props.animation;
    style.animation = `${name} ${props.animationDurationSec}s ease forwards`;
  }

  function onBlur() {
    if (!onEdit || !ref.current) return;
    onEdit({ ...props, text: ref.current.innerText });
  }

  return (
    <section className={`${bgClass} ${pyClass}`} onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
      <div className={`mx-auto ${maxW} px-4 ${textAlign}`} style={{ display: 'flex', alignItems: props?.verticalAlign === 'center' ? 'center' : props?.verticalAlign === 'bottom' ? 'flex-end' : 'flex-start' }}>
        <h2
          ref={ref}
          contentEditable={editable}
          suppressContentEditableWarning
          onBlur={onBlur}
          className="text-2xl font-semibold"
          style={style}
        >
          {props?.text}
        </h2>
      </div>
    </section>
  );
}

function Paragraph({ props, editable, onEdit }: { props: any; editable?: boolean; onEdit?: (p: any) => void }) {
  const ref = React.useRef<HTMLParagraphElement | null>(null);
  const bgClass = props?.bg === 'white' ? 'bg-white' : props?.bg === 'gray' ? 'bg-gray-50' : '';
  const pyClass = props?.padding === 'large' ? 'py-12' : props?.padding === 'medium' ? 'py-8' : props?.padding === 'small' ? 'py-4' : 'py-6';
  const maxW = props?.maxWidth === 'narrow' ? 'max-w-3xl' : props?.maxWidth === 'medium' ? 'max-w-5xl' : props?.maxWidth === 'wide' ? 'max-w-7xl' : 'max-w-7xl';
  const textAlign = props?.align === 'center' ? 'text-center' : props?.align === 'right' ? 'text-right' : 'text-left';
  const [hovered, setHovered] = React.useState(false);
  const style: React.CSSProperties = {};
  if (props?.textColor) style.color = hovered && props?.hoverTextColor ? props.hoverTextColor : props.textColor;
  if (props?.bgColor) style.backgroundColor = hovered && props?.hoverBgColor ? props.hoverBgColor : props.bgColor;
  if (props?.borderRadius || props?.borderRadius === 0) style.borderRadius = (props.borderRadius ?? 0) + 'px';
  if (props?.borderWidth) style.border = `${props.borderWidth}px solid ${props.borderColor || '#e5e7eb'}`;
  if (typeof props?.fontSizePx !== 'undefined' && props.fontSizePx !== null) style.fontSize = `${props.fontSizePx}px`;
  else if (props?.fontSize) style.fontSize = props.fontSize === 'small' ? '0.95rem' : props.fontSize === 'large' ? '1.125rem' : '1rem';
  if (props?.fontFamily) style.fontFamily = props.fontFamily;
  if (props?.margin) style.margin = props.margin;
  if (props?.paddingPx || props?.paddingPx === 0) style.padding = `${props.paddingPx ?? 0}px`;
  else if (props?.advPadding) style.padding = props.advPadding;
  if (props?.transition) style.transition = props.transition;

  function onBlur() {
    if (!onEdit || !ref.current) return;
    onEdit({ ...props, text: ref.current.innerText });
  }

  return (
    <section className={`${bgClass} ${pyClass}`} onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
      <div className={`mx-auto ${maxW} px-4 ${textAlign} text-gray-700`} style={{ display: 'flex', alignItems: props?.verticalAlign === 'center' ? 'center' : props?.verticalAlign === 'bottom' ? 'flex-end' : 'flex-start' }}>
        <p ref={ref} contentEditable={editable} suppressContentEditableWarning onBlur={onBlur} className="prose prose-lg" style={style}>
          {props?.text}
        </p>
      </div>
    </section>
  );
}

function ImageSection({ props, editable }: { props: any; editable?: boolean }) {
  const bgClass = props?.bg === 'white' ? 'bg-white' : props?.bg === 'gray' ? 'bg-gray-50' : '';
  const pyClass = props?.padding === 'large' ? 'py-12' : props?.padding === 'medium' ? 'py-8' : props?.padding === 'small' ? 'py-4' : 'py-6';
  const maxW = props?.maxWidth === 'narrow' ? 'max-w-3xl' : props?.maxWidth === 'medium' ? 'max-w-5xl' : 'max-w-7xl';
  const textAlign = props?.align === 'center' ? 'text-center' : props?.align === 'right' ? 'text-right' : 'text-left';

  return (
    <section className={`${bgClass} ${pyClass}`}>
      <div className={`mx-auto ${maxW} px-4 ${textAlign}`}>
        <img src={props?.src} alt={props?.alt || ''} className="mx-auto rounded-lg shadow" />
      </div>
    </section>
  );
}

function TwoColumn({ props, editable, onEdit }: { props: any; editable?: boolean; onEdit?: (p: any) => void }) {
  const bgClass = props?.bg === 'white' ? 'bg-white' : props?.bg === 'gray' ? 'bg-gray-50' : '';
  const pyClass = props?.padding === 'large' ? 'py-12' : props?.padding === 'medium' ? 'py-8' : props?.padding === 'small' ? 'py-4' : 'py-8';
  const maxW = props?.maxWidth === 'narrow' ? 'max-w-3xl' : props?.maxWidth === 'medium' ? 'max-w-5xl' : 'max-w-7xl';
  const textAlign = props?.align === 'center' ? 'text-center' : props?.align === 'right' ? 'text-right' : 'text-left';

  const leftRef = React.useRef<HTMLDivElement | null>(null);
  const rightRef = React.useRef<HTMLDivElement | null>(null);
  function onBlur() {
    if (!onEdit) return;
    onEdit({ ...props, left: leftRef.current?.innerText, right: rightRef.current?.innerText });
  }

  return (
    <section className={`${bgClass} ${pyClass}`}>
      <div className={`mx-auto ${maxW} px-4 grid gap-6 md:grid-cols-2 ${textAlign}`}>
        <div ref={leftRef} contentEditable={editable} suppressContentEditableWarning onBlur={onBlur} className="text-gray-700">{props?.left}</div>
        <div ref={rightRef} contentEditable={editable} suppressContentEditableWarning onBlur={onBlur} className="text-gray-700">{props?.right}</div>
      </div>
    </section>
  );
}

function ButtonSection({ props }: { props: any }) {
  const [hovered, setHovered] = React.useState(false);
  const style: React.CSSProperties = {};
  // text color and hover
  if (props?.textColor) style.color = hovered && props?.hoverTextColor ? props.hoverTextColor : props.textColor;
  // background color and hover
  if (props?.bgColor) style.backgroundColor = hovered && props?.hoverBgColor ? props.hoverBgColor : props.bgColor;
  // padding: support shorthand string ("10px 8px 10px 8px") or numeric paddingPx
  if (props?.padding) style.padding = props.padding;
  else if (props?.paddingPx || props?.paddingPx === 0) style.padding = `${props.paddingPx ?? 0}px`;
  // borders
  if (props?.borderRadius || props?.borderRadius === 0) style.borderRadius = (props.borderRadius ?? 0) + 'px';
  if (props?.borderWidth) style.border = `${props.borderWidth}px solid ${props.borderColor || '#e5e7eb'}`;
  if (props?.transition) style.transition = props.transition;

  const cls = 'inline-block';
  return (
    <div>
      <a
        href={props?.href || '#'}
        className={cls}
        style={style}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {props?.text || 'Button'}
      </a>
    </div>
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
                <div className="mt-4">
                  <div className="text-sm font-medium text-gray-900">{it.name || it.author}</div>
                  {it.role && <div className="text-xs text-gray-500">{it.role}</div>}
                </div>
              </blockquote>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function SectionRenderer({ section, editable, selectedId, onEdit, onSelect, onDropIntoContainer, onAddChild }: { section: Section; editable?: boolean; selectedId?: string; onEdit?: ((id: string, props: any) => void) | undefined; onSelect?: (id: string) => void; onDropIntoContainer?: (id: string) => void; onAddChild?: (containerId: string, type: string) => void }) {
  const { type, props } = section;

  switch (type) {
    case 'hero':
      return <Hero props={props} />;
    case 'heading':
      return <Heading props={props} editable={editable} onEdit={onEdit ? ((p: any) => onEdit(section.id, p)) : undefined} />;
    case 'paragraph':
      return <Paragraph props={props} editable={editable} onEdit={onEdit ? ((p: any) => onEdit(section.id, p)) : undefined} />;
    case 'image':
      return <ImageSection props={props} editable={editable} />;
    case 'twoColumn':
      return <TwoColumn props={props} editable={editable} onEdit={onEdit ? ((p: any) => onEdit(section.id, p)) : undefined} />;
    case 'button':
      return <ButtonSection props={props} />;
    case 'spacer':
      return <Spacer props={props} />;
    case 'testimonialsMarquee':
      return <TestimonialsMarquee props={props} />;
    case 'container':
      // render children according to columns
      const cols = props?.columns || 1;
      const rows = props?.rows || 1;
      const gridClass = '';
      const bgClass = props?.bg === 'white' ? 'bg-white' : props?.bg === 'gray' ? 'bg-gray-50' : '';
      const pyClass = props?.padding === 'large' ? 'py-12' : props?.padding === 'medium' ? 'py-8' : 'py-6';
      const maxW = props?.maxWidth === 'narrow' ? 'max-w-3xl' : props?.maxWidth === 'medium' ? 'max-w-5xl' : 'max-w-7xl';
      // We must keep page content constrained within the page wrapper width.
      // Don't apply `margin` as an external margin on the `.mx-auto` wrapper (that would push layout).
      // Instead convert any margin values into inner padding on the container's inner element so spacing stays within page width.
      const containerStyleOuter: React.CSSProperties = {};
      if (props?.bgColor) containerStyleOuter.backgroundColor = props.bgColor;
      if (props?.borderRadius || props?.borderRadius === 0) containerStyleOuter.borderRadius = (props.borderRadius ?? 0) + 'px';
      if (props?.borderWidth) containerStyleOuter.border = `${props.borderWidth}px solid ${props.borderColor || '#e5e7eb'}`;

      // Helper: map maxWidth key to approximate pixel width
      function wrapperWidthPx(key: string | undefined) {
        if (key === 'narrow') return 768;
        if (key === 'medium') return 1024;
        if (key === 'wide') return 1280;
        return 1024;
      }

      // Parse CSS-like margin string "10px 0px 5px 0px" into numbers (px)
      function parseMargin(m: any) {
        if (!m) return [0, 0, 0, 0];
        const parts = String(m).split(/\s+/).filter(Boolean);
        // normalize to 4 parts
        while (parts.length < 4) parts.push(parts[parts.length - 1] || '0');
        const nums = parts.slice(0, 4).map((p) => {
          const n = Number(String(p).replace('px', ''));
          return isNaN(n) ? 0 : n;
        });
        return nums as [number, number, number, number];
      }

      const containerInnerStyle: React.CSSProperties = {};
      if (props?.paddingPx || props?.paddingPx === 0) containerInnerStyle.padding = `${props.paddingPx ?? 0}px`;
      else if (props?.advPadding) containerInnerStyle.padding = props.advPadding;

      // Apply margins carefully: allow vertical (including negative) as external marginTop/marginBottom,
      // but clamp horizontal margins so they cannot exceed the page wrapper width (prevent overflow).
      if (props?.margin) {
        const [mt, mr, mb, ml] = parseMargin(props.margin);
        // set vertical margins directly
        if (mt) containerStyleOuter.marginTop = `${mt}px`;
        if (mb) containerStyleOuter.marginBottom = `${mb}px`;
        // clamp horizontal margins to within half the wrapper width to avoid overflow
        const wrapPx = wrapperWidthPx(props?.maxWidth);
        const clamp = Math.floor(wrapPx / 2);
        const clampedLeft = Math.max(-clamp, Math.min(clamp, ml));
        const clampedRight = Math.max(-clamp, Math.min(clamp, mr));
        if (clampedLeft) containerStyleOuter.marginLeft = `${clampedLeft}px`;
        if (clampedRight) containerStyleOuter.marginRight = `${clampedRight}px`;
      }

      // build CSS grid style: use responsive auto-fit grid so cards wrap on small screens
      const minColPx = props?.cardMinWidth || 260;
      const gridStyle: React.CSSProperties = {
        display: 'grid',
        gap: '1.5rem',
        gridTemplateColumns: `repeat(auto-fit, minmax(${minColPx}px, 1fr))`,
      };
      if (rows > 1) {
        gridStyle.gridTemplateRows = `repeat(${rows}, auto)`;
      }

      return (
        <section className={`${bgClass} ${pyClass}`} onClick={() => onSelect && onSelect(section.id)} style={{ cursor: onSelect ? 'pointer' : undefined }} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); onDropIntoContainer && onDropIntoContainer(section.id); }}>
          <div className={`mx-auto ${maxW} px-4`} style={containerStyleOuter}>
            <div className="mb-3 flex items-center justify-between">
                    {editable && <div className="text-sm font-medium">Container</div>}
                    {onAddChild && (
                <div className="flex gap-2">
                  <button onClick={(e) => { e.stopPropagation(); onAddChild(section.id, 'heading'); }} className="text-xs rounded border px-2 py-1">+Heading</button>
                  <button onClick={(e) => { e.stopPropagation(); onAddChild(section.id, 'paragraph'); }} className="text-xs rounded border px-2 py-1">+Paragraph</button>
                  <button onClick={(e) => { e.stopPropagation(); onAddChild(section.id, 'button'); }} className="text-xs rounded border px-2 py-1">+Button</button>
                  <button onClick={(e) => { e.stopPropagation(); onAddChild(section.id, 'container'); }} className="text-xs rounded border px-2 py-1">+Container</button>
                </div>
              )}
            </div>

            <div style={{ ...containerInnerStyle, ...gridStyle }}>
              {(props?.children || []).map((child: any, idx: number) => {
                // allow child vertical alignment to take effect by wrapping child in a flex column
                const childVA = child?.props?.verticalAlign ?? props?.verticalAlign ?? 'top';
                const justify = childVA === 'center' ? 'center' : childVA === 'bottom' ? 'flex-end' : 'flex-start';
                const childWrapperStyle: React.CSSProperties = { display: 'flex', flexDirection: 'column', justifyContent: justify };
                // if child has margin, convert it to padding on the wrapper so it stays inside the page width
                if (child?.props?.margin) childWrapperStyle.padding = child.props.margin;
                // clicking a child should select that child instead of the parent container
                return (
                  <div key={child.id} className="" style={{ ...childWrapperStyle, cursor: onSelect ? 'pointer' : undefined }} onClick={(e) => { e.stopPropagation(); onSelect && onSelect(child.id); }}>
                    <SectionRenderer section={child} editable={selectedId === child.id} selectedId={selectedId ?? undefined} onEdit={onEdit} onSelect={onSelect} onDropIntoContainer={onDropIntoContainer} onAddChild={onAddChild} />
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      );
    default:
      return null;
  }
}
