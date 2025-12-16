import { SectionInstance } from '@/lib/builder/templates';
import HeroSection from './sections/HeroSection';
import CTASection from './sections/CTASection';
import TestimonialsMarquee from './TestimonialsMarquee';
import CourseGridSection from './sections/CourseGridSection';

export default function SectionRenderer({ sections }: { sections: SectionInstance[] }) {
  return (
    <>
      {sections.map((s) => {
        if (s.type === 'hero') return <HeroSection key={s.id} {...(s.props as any)} />;
        if (s.type === 'cta') return <CTASection key={s.id} {...(s.props as any)} />;
        if (s.type === 'testimonials') return <TestimonialsMarquee key={s.id} />;
        if (s.type === 'courseGrid') return <CourseGridSection key={s.id} {...(s.props as any)} />;
        return null;
      })}
    </>
  );
}
