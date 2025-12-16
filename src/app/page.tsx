import SectionRenderer from '@/components/site/SectionRenderer';

export default function HomePage() {
  const sections = [
    {
      id: 'hero-1',
      type: 'hero',
      props: {
        headline: 'Learn. Get Certified. Level up.',
        subheadline:
          'Professional certifications, career-ready training, and real support — built for results.',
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

  return <SectionRenderer sections={sections} />;
}
