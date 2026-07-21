import { LucideIcon } from 'lucide-react';
import { motion } from 'framer-motion';

const skillDescriptions: Record<string, string> = {
  Docker: 'Docker helps package and deploy applications consistently across environments.',
  Git: 'Git is the industry-standard version control system used for team collaboration.',
  SQL: 'SQL is essential for working with relational databases and backend systems.',
  AWS: 'AWS is the leading cloud platform used by many companies worldwide.',
  TypeScript: 'TypeScript improves code quality and maintainability in modern web applications.',
  'REST API': 'REST APIs allow applications to communicate with each other efficiently.',
  'Data Structures': 'Data structures are fundamental for writing efficient software.',
  Algorithms: 'Algorithms help solve problems efficiently and are frequently tested in interviews.',
  'System Design': 'System design skills are important for building scalable applications.',
  'Unit Testing': 'Unit testing helps ensure code reliability and reduces bugs.',
  'CI/CD': 'CI/CD automates testing and deployment for faster software delivery.',
  Microservices: 'Microservices allow large applications to be split into smaller manageable services.',
};

export function InfoListCard({
  title,
  items,
  icon: Icon,
  tone = 'neutral',
}: {
  title: string;
  items: string[];
  icon: LucideIcon;
  tone?: 'positive' | 'negative' | 'neutral';
}) {
  const toneClasses = {
    positive: 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-950/40',
    negative: 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40',
    neutral: 'text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-950/40',
  }[tone];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="card p-5"
    >
      <div className="flex items-center gap-2 mb-3">
        <div className={`p-1.5 rounded-lg ${toneClasses}`}>
          <Icon className="w-4 h-4" />
        </div>
        <h3 className="font-semibold">{title}</h3>
      </div>

      {items.length === 0 ? (
        <p className="text-sm text-slate-400">Nothing to show.</p>
      ) : (
        <ul className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
          {items.map((item, i) => (
            <li key={i}>
              <div className="flex gap-2">
                <span className="text-slate-400">•</span>
                <span className="font-medium">{item}</span>
              </div>

              {title === 'Missing Skills' && skillDescriptions[item] && (
                <p className="ml-5 mt-1 text-xs text-slate-500">
                  {skillDescriptions[item]}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </motion.div>
  );
}