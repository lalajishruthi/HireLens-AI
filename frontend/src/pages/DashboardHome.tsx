import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Upload,
  History,
  GitCompare,
  Sparkles,
  TrendingUp,
  Target,
  Award,
} from 'lucide-react';

export default function DashboardHome() {
  const { user } = useAuth();

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">

      {/* Welcome Section */}
      <div className="mb-10">
        <h1 className="text-4xl font-bold mb-2">
          Welcome Back, {user?.name || 'User'} 👋
        </h1>

        <p className="text-slate-500 dark:text-slate-400">
          Continue improving your resume and boost your chances of landing interviews.
        </p>
      </div>

      {/* Quick Actions */}
      <div className="grid md:grid-cols-3 gap-6 mb-10">

        <Link
          to="/upload"
          className="card p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
        >
          <Upload className="w-10 h-10 text-brand-600 mb-4" />
          <h3 className="text-lg font-semibold mb-2">Upload Resume</h3>
          <p className="text-sm text-slate-500">
            Analyze a new resume using AI.
          </p>
        </Link>

        <Link
          to="/history"
          className="card p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
        >
          <History className="w-10 h-10 text-brand-600 mb-4" />
          <h3 className="text-lg font-semibold mb-2">Resume History</h3>
          <p className="text-sm text-slate-500">
            View all previous analyses and reports.
          </p>
        </Link>

        <Link
          to="/compare"
          className="card p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
        >
          <GitCompare className="w-10 h-10 text-brand-600 mb-4" />
          <h3 className="text-lg font-semibold mb-2">Compare Resumes</h3>
          <p className="text-sm text-slate-500">
            Compare multiple resumes side-by-side.
          </p>
        </Link>

      </div>

      {/* Statistics */}
      <div className="grid md:grid-cols-4 gap-6 mb-10">

        <div className="card p-6 text-center">
          <TrendingUp className="w-8 h-8 mx-auto text-green-500 mb-3" />
          <h3 className="text-3xl font-bold">92%</h3>
          <p className="text-sm text-slate-500">ATS Accuracy</p>
        </div>

        <div className="card p-6 text-center">
          <Target className="w-8 h-8 mx-auto text-blue-500 mb-3" />
          <h3 className="text-3xl font-bold">1000+</h3>
          <p className="text-sm text-slate-500">Resumes Analyzed</p>
        </div>

        <div className="card p-6 text-center">
          <Award className="w-8 h-8 mx-auto text-yellow-500 mb-3" />
          <h3 className="text-3xl font-bold">50+</h3>
          <p className="text-sm text-slate-500">Supported Skills</p>
        </div>

        <div className="card p-6 text-center">
          <Sparkles className="w-8 h-8 mx-auto text-purple-500 mb-3" />
          <h3 className="text-3xl font-bold">24/7</h3>
          <p className="text-sm text-slate-500">AI Assistance</p>
        </div>

      </div>

      {/* Career Insights */}
      <div className="card p-8 mb-10">
        <div className="flex items-center gap-3 mb-4">
          <Sparkles className="w-6 h-6 text-brand-600" />
          <h2 className="text-2xl font-bold">
            AI Career Insights
          </h2>
        </div>

        <div className="space-y-4 text-slate-600 dark:text-slate-300">

          <p>
            Modern Software Engineer roles frequently require:
            <span className="font-medium">
              {' '}Git, Docker, SQL, REST APIs, AWS, CI/CD,
              Data Structures, Algorithms, and System Design.
            </span>
          </p>

          <p>
            Adding these skills to your resume can significantly
            improve ATS matching and recruiter visibility.
          </p>

          <p>
            Employers increasingly prioritize practical project
            experience, cloud technologies, and problem-solving abilities.
          </p>

        </div>
      </div>

      {/* Premium Banner */}
      <div className="rounded-3xl overflow-hidden bg-gradient-to-r from-brand-600 via-brand-700 to-purple-700 text-white p-10 shadow-2xl">

        <h2 className="text-3xl font-bold mb-3">
          HireLens AI Career Platform
        </h2>

        <p className="text-brand-100 text-lg mb-6">
          Analyze resumes, compare versions, track career growth,
          and receive AI-powered recommendations.
        </p>

        <Link
          to="/upload"
          className="inline-block bg-white text-brand-700 font-semibold px-6 py-3 rounded-xl hover:bg-slate-100 transition-colors"
        >
          Upload Resume →
        </Link>

      </div>

    </div>
  );
}