import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FileText,
  Target,
  Sparkles,
  BarChart3,
  ShieldCheck,
  MessageSquare,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const features = [
  {
    icon: Target,
    title: 'ATS Compatibility Score',
    desc: 'Know exactly how well your resume will survive automated screening.',
  },
  {
    icon: Sparkles,
    title: 'AI-Powered Suggestions',
    desc: 'Get tailored recommendations to strengthen skills, summary, and impact.',
  },
  {
    icon: BarChart3,
    title: 'Visual Dashboard',
    desc: 'See your resume score, skill gaps, and strengths at a glance.',
  },
  {
    icon: ShieldCheck,
    title: 'Role-Specific Analysis',
    desc: 'Compare your resume against real skill benchmarks for your target role.',
  },
  {
    icon: MessageSquare,
    title: 'AI Chat Assistant',
    desc: 'Ask follow-up questions and get instant resume coaching.',
  },
  {
    icon: FileText,
    title: 'Downloadable Reports',
    desc: 'Export a polished PDF report to track your progress over time.',
  },
];

export default function Landing() {
  const { user } = useAuth();

  return (
    <div className="animate-fade-in">

      {/* Hero Section */}
      <section className="max-w-5xl mx-auto px-6 pt-20 pb-24 text-center relative overflow-hidden">

        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-brand-500/20 blur-3xl rounded-full" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/20 blur-3xl rounded-full" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <span className="inline-block px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-950/40 text-brand-600 dark:text-brand-400 text-xs font-semibold mb-6">
            AI-POWERED RESUME INTELLIGENCE
          </span>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight mb-6">
            Land More Interviews With{' '}
            <span className="text-brand-600">
              AI-Powered Resume Intelligence
            </span>
          </h1>

          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto mb-10">
            Analyze your resume against modern recruiter and ATS standards.
            Get actionable insights, skill-gap analysis, and AI-powered
            recommendations in seconds.
          </p>

          <div className="flex items-center justify-center gap-4">
            <Link
              to={user ? '/upload' : '/register'}
              className="btn-primary text-base px-8 py-3"
            >
              Analyze My Resume
            </Link>

            <Link
              to={user ? '/history' : '/login'}
              className="btn-secondary text-base px-8 py-3"
            >
              {user ? 'View History' : 'Sign In'}
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Statistics */}
      <section className="max-w-5xl mx-auto px-6 pb-20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">

          <div className="card p-6 text-center">
            <h3 className="text-xl font-bold text-brand-600">
              AI-Powered
            </h3>
            <p className="text-sm text-slate-500">
              Analysis
            </p>
          </div>

          <div className="card p-6 text-center">
            <h3 className="text-xl font-bold text-brand-600">
              ATS
            </h3>
            <p className="text-sm text-slate-500">
              Optimization
            </p>
          </div>

          <div className="card p-6 text-center">
            <h3 className="text-xl font-bold text-brand-600">
              Resume
            </h3>
            <p className="text-sm text-slate-500">
              History
            </p>
          </div>

          <div className="card p-6 text-center">
            <h3 className="text-xl font-bold text-brand-600">
              Instant
            </h3>
            <p className="text-sm text-slate-500">
              Feedback
            </p>
          </div>

        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-6 pb-24">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
              className="card p-6 hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 border border-slate-200 dark:border-slate-800"
            >
              <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-950/40 flex items-center justify-center mb-4">
                <f.icon className="w-5 h-5 text-brand-600 dark:text-brand-400" />
              </div>

              <h3 className="font-semibold mb-1.5">{f.title}</h3>

              <p className="text-sm text-slate-500 dark:text-slate-400">
                {f.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-6xl mx-auto px-6 pb-24">
        <h2 className="text-3xl font-bold text-center mb-12">
          How HireLens Works
        </h2>

        <div className="grid md:grid-cols-3 gap-8">

          <div className="card p-6 text-center hover:shadow-xl transition-all duration-300">
            <div className="text-4xl font-bold text-brand-600 mb-4">1</div>
            <h3 className="font-semibold mb-2">Upload Resume</h3>
            <p className="text-sm text-slate-500">
              Upload your PDF resume securely.
            </p>
          </div>

          <div className="card p-6 text-center hover:shadow-xl transition-all duration-300">
            <div className="text-4xl font-bold text-brand-600 mb-4">2</div>
            <h3 className="font-semibold mb-2">AI Analysis</h3>
            <p className="text-sm text-slate-500">
              HireLens analyzes ATS compatibility and skills.
            </p>
          </div>

          <div className="card p-6 text-center hover:shadow-xl transition-all duration-300">
            <div className="text-4xl font-bold text-brand-600 mb-4">3</div>
            <h3 className="font-semibold mb-2">Get Insights</h3>
            <p className="text-sm text-slate-500">
              Receive recommendations and improve your resume.
            </p>
          </div>

        </div>
      </section>

      {/* CTA */}
      <section className="max-w-4xl mx-auto px-6 pb-24 text-center">
        <div className="card p-10 bg-gradient-to-br from-brand-600 to-brand-800 text-white border-none">
          <h2 className="text-2xl font-bold mb-3">
            Ready to see your resume score?
          </h2>

          <p className="text-brand-100 mb-6">
            Upload your resume and get a full breakdown in under a minute.
          </p>

          <Link
            to={user ? '/upload' : '/register'}
            className="inline-block bg-white text-brand-700 font-semibold px-6 py-3 rounded-xl hover:bg-brand-50 transition-colors"
          >
            Get Started Free
          </Link>
        </div>
      </section>

    </div>
  );
}