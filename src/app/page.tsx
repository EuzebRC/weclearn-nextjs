import SectionRenderer from '@/components/site/SectionRenderer';
import { SectionInstance } from '@/lib/builder/templates';
import Navbar from '@/components/site/Navbar';

export default function HomePage() {
  const sections: SectionInstance[] = [
    {
      id: 'hero-1',
      type: 'hero',
      props: {
        headline: 'Welcome to WECLEARN, an E-learning Platform of Worldwide E-Learning Campus!',
        subheadline:
          'The best E-Learning & Certification Platform. Discover endless learning possibilities with us. From UK degree progression through vocationally related pathways to professional certifications like PMP, PHRI, CIPS, and IT courses, we are your gateway to educational excellence.',
        primaryText: 'Browse Courses',
        primaryHref: '/courses',
        secondaryText: 'Contact us',
        secondaryHref: '/contact',
      },
    },
    {
      id: 'courses-1',
      type: 'courseGrid',
      props: {
        title: 'Popular courses',
        subtitle: 'Pick a category and start learning today.',
        limit: 6,
      },
    },
    { id: 'testimonials-1', type: 'testimonials', props: {} },
    {
      id: 'cta-1',
      type: 'cta',
      props: {
        headline: 'Ready to transform your career?',
        subheadline: 'Join thousands of professionals who have advanced their skills with WECLEARN.',
        buttonText: 'Get started',
        buttonHref: '/courses',
      },
    },
  ];

  return (
    <>
      <Navbar />
      <SectionRenderer sections={sections} />
    </>
  );
}
