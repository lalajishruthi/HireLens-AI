import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FileText, GitCompare } from 'lucide-react';
import { api } from '../lib/api';
import { Resume } from '../types';

export default function History() {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/resumes/history').then((res) => setResumes(res.data.data)).finally(() => setLoading(false));
  }, []);

  function toggleSelect(id: string) {
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : s.length < 3 ? [...s, id] : s));
  }

  if (loading) return <div className="text-center py-24 text-slate-400">Loading history...</div>;

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Resume History</h1>
          <p className="text-sm text-slate-500">Select up to 3 resumes to compare side-by-side.</p>
        </div>
        {selected.length >= 2 && (
          <Link to={`/compare?ids=${selected.join(',')}`} className="btn-primary">
            <GitCompare className="w-4 h-4" /> Compare ({selected.length})
          </Link>
        )}
      </div>

      {resumes.length === 0 ? (
        <div className="card p-10 text-center text-slate-400">
          No resumes yet. <Link to="/upload" className="text-brand-600 font-medium">Upload one</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {resumes.map((r, i) => {
            const analysis = r.analyses[0];
            return (
              <motion.div
                key={r.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className="card p-4 flex items-center gap-4"
              >
                <input type="checkbox" checked={selected.includes(r.id)} onChange={() => toggleSelect(r.id)} className="accent-brand-600 w-4 h-4" />
                <FileText className="w-8 h-8 text-brand-600 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <Link to={`/dashboard/${r.id}`} className="font-medium hover:text-brand-600 transition-colors truncate block">
                    {r.fileName}
                  </Link>
                  <p className="text-xs text-slate-400">
                    {r.targetRole} · {new Date(r.createdAt).toLocaleDateString()}
                  </p>
                </div>
                {analysis && (
                  <div className="flex gap-4 text-sm">
                    <div className="text-center">
                      <div className="font-bold text-brand-600">{analysis.resumeScore}</div>
                      <div className="text-xs text-slate-400">Score</div>
                    </div>
                    <div className="text-center">
                      <div className="font-bold text-brand-600">{analysis.atsScore}</div>
                      <div className="text-xs text-slate-400">ATS</div>
                    </div>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
