import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api } from '../lib/api';
import { Resume } from '../types';
import { ScoreGauge } from '../components/ScoreGauge';

export default function Compare() {
  const [searchParams] = useSearchParams();
  const ids = searchParams.get('ids') || '';
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!ids) return;
    api
      .get(`/resumes/compare?ids=${ids}`)
      .then((res) => setResumes(res.data.data))
      .catch(() => setError('Could not load comparison.'))
      .finally(() => setLoading(false));
  }, [ids]);

  if (loading) return <div className="text-center py-24 text-slate-400">Loading comparison...</div>;
  if (error) return <div className="text-center py-24 text-red-500">{error}</div>;

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <h1 className="text-2xl font-bold mb-8">Compare Resumes</h1>

      <div className={`grid gap-6 grid-cols-1 sm:grid-cols-${Math.min(resumes.length, 3)}`}>
        {resumes.map((r, i) => {
          const a = r.analyses[0];
          return (
            <motion.div key={r.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="card p-6">
              <h3 className="font-semibold truncate mb-1">{r.fileName}</h3>
              <p className="text-xs text-slate-400 mb-4">{r.targetRole}</p>

              {a ? (
                <>
                  <div className="flex justify-center gap-4 mb-4">
                    <ScoreGauge score={a.resumeScore} label="Score" size={100} />
                    <ScoreGauge score={a.atsScore} label="ATS" size={100} />
                  </div>
                  <div className="text-sm space-y-2">
                    <p><span className="font-medium">{a.skillsDetected.length}</span> skills detected</p>
                    <p><span className="font-medium">{a.missingSkills.length}</span> missing skills</p>
                    <p><span className="font-medium">{a.strengths.length}</span> strengths</p>
                    <p><span className="font-medium">{a.weaknesses.length}</span> weaknesses</p>
                  </div>
                </>
              ) : (
                <p className="text-sm text-slate-400">No analysis available.</p>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
