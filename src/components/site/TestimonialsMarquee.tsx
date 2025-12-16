'use client';

import { motion, useReducedMotion } from 'framer-motion';

const testimonials = [
  { name: 'Aline M.', role: 'Project Coordinator', text: 'WECLEARN helped me pass CAPM and land interviews in 3 weeks.' },
  { name: 'Kevin N.', role: 'Procurement Officer', text: 'The CIPS training was structured, practical, and very supportive.' },
  { name: 'Grace U.', role: 'Student', text: 'IELTS prep lessons were clear and the mock tests boosted my score.' },
  { name: 'Jean P.', role: 'IT Support', text: 'I finally understood cloud basics and started Azure confidently.' },
  { name: 'Diane K.', role: 'Operations', text: 'Great trainers and very professional communication throughout.' },
];

function Row({ reverse }: { reverse?: boolean }) {
  return (
    <div className="relative overflow-hidden">
      <div
        className={[
          'flex w-max gap-4 py-2',
          reverse ? 'animate-marquee-reverse' : 'animate-marquee',
        ].join(' ')}
      >
        {[...testimonials, ...testimonials].map((t, i) => (
          <div key={`${t.name}-${i}`} className="w-[320px] shrink-0 rounded-2xl border bg-white p-4 shadow-sm">
            <p className="text-sm text-slate-700">“{t.text}”</p>
            <div className="mt-3 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold">{t.name}</p>
                <p className="text-xs text-slate-500">{t.role}</p>
              </div>
              <div className="text-slate-400">★★★★★</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function TestimonialsMarquee() {
  const reduce = useReducedMotion();

  return (
    <section className="py-14">
      <div className="mx-auto max-w-7xl px-4">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 12 }}
          whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.45 }}
        >
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">What learners say</h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Smooth, practical, and supportive learning—built for real outcomes.
          </p>
        </motion.div>

        <div className="mt-8 space-y-3">
          <Row />
          <Row reverse />
        </div>
      </div>
    </section>
  );
}
