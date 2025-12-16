export type SectionInstance = {
  id: string;
  type: 'hero' | 'cta' | 'testimonials' | 'courseGrid';
  props: Record<string, any>;
};

export type SectionTemplate = {
  type: SectionInstance['type'];
  label: string;
  category: 'Header' | 'Hero' | 'Testimonials' | 'Courses' | 'CTA';
  defaultProps: Record<string, any>;
};

export const sectionTemplates: SectionTemplate[] = [
  {
    type: 'hero',
    label: 'Hero — Split (WECLEARN)',
    category: 'Hero',
    defaultProps: {
      headline: 'Learn. Get Certified. Level up.',
      subheadline: 'Professional certifications, career-ready training, and real support — built for results.',
      primaryText: 'Browse Courses',
      primaryHref: '/courses',
      secondaryText: 'Talk to us',
      secondaryHref: '/contact',
    },
  },
  {
    type: 'courseGrid',
    label: 'Courses — Featured Grid',
    category: 'Courses',
    defaultProps: {
      title: 'Popular courses',
      subtitle: 'Choose a path and start building momentum today.',
      limit: 6,
    },
  },
  {
    type: 'testimonials',
    label: 'Testimonials — Scrolling',
    category: 'Testimonials',
    defaultProps: {},
  },
  {
    type: 'cta',
    label: 'CTA — Simple',
    category: 'CTA',
    defaultProps: {
      title: 'Ready to begin?',
      body: 'Create an account to track your courses and unlock pricing.',
      buttonText: 'Create free account',
      buttonHref: '/account/register',
    },
  },
];
