export type CertCategory = {
  id: string;
  name: string;
  description: string;
  featured: { title: string; href: string; blurb: string }[];
};

export const certCategories: CertCategory[] = [
  {
    id: 'pmi',
    name: 'PMI Certifications',
    description: 'Project management certifications for every career stage—from CAPM to PMP and beyond.',
    featured: [
      { title: 'PMP®', href: '/courses/pmp', blurb: 'Gold-standard project management certification.' },
      { title: 'CAPM®', href: '/courses/capm', blurb: 'Perfect for early-career PMs and students.' },
    ],
  },
  {
    id: 'cips',
    name: 'CIPS',
    description: 'Procurement and supply certifications with globally recognized levels.',
    featured: [
      { title: 'CIPS Level 2', href: '/courses/cips-level-2', blurb: 'Foundation certificate in procurement.' },
      { title: 'CIPS Level 4', href: '/courses/cips-level-4', blurb: 'Diploma in procurement and supply.' },
    ],
  },
  {
    id: 'tech',
    name: 'Tech & Cloud',
    description: 'Cloud, cybersecurity, and IT support pathways designed for real job outcomes.',
    featured: [
      { title: 'Azure Fundamentals', href: '/courses/azure-fundamentals', blurb: 'Start your cloud journey.' },
      { title: 'IT Support', href: '/courses/it-support', blurb: 'Get job-ready support skills.' },
    ],
  },
  {
    id: 'english',
    name: 'English & IELTS',
    description: 'Improve your English and prepare with structured IELTS training.',
    featured: [
      { title: 'IELTS Prep', href: '/courses/ielts-prep', blurb: 'Training and exam preparation.' },
    ],
  },
];
