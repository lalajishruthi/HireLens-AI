import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Users, FileText, BarChart3, TrendingUp } from 'lucide-react';
import { api } from '../lib/api';

interface Stats {
  userCount: number;
  resumeCount: number;
  analysisCount: number;
  avgResumeScore: number;
  avgAtsScore: number;
}

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
  _count: { resumes: number };
}

export default function Admin() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/admin/stats'), api.get('/admin/users')])
      .then(([s, u]) => {
        setStats(s.data.data);
        setUsers(u.data.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center py-24 text-slate-400">Loading admin dashboard...</div>;

  const cards = [
    { label: 'Total Users', value: stats?.userCount, icon: Users },
    { label: 'Resumes Analyzed', value: stats?.resumeCount, icon: FileText },
    { label: 'Avg. Resume Score', value: stats?.avgResumeScore, icon: BarChart3 },
    { label: 'Avg. ATS Score', value: stats?.avgAtsScore, icon: TrendingUp },
  ];

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <h1 className="text-2xl font-bold mb-8">Admin Dashboard</h1>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {cards.map((c, i) => (
          <motion.div key={c.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="card p-6">
            <c.icon className="w-5 h-5 text-brand-600 mb-3" />
            <div className="text-2xl font-bold">{c.value}</div>
            <div className="text-sm text-slate-500">{c.label}</div>
          </motion.div>
        ))}
      </div>

      <div className="card p-6">
        <h2 className="font-semibold mb-4">All Users</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <th className="pb-2 pr-4">Name</th>
                <th className="pb-2 pr-4">Email</th>
                <th className="pb-2 pr-4">Role</th>
                <th className="pb-2 pr-4">Resumes</th>
                <th className="pb-2">Joined</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-slate-100 dark:border-slate-900">
                  <td className="py-2 pr-4">{u.name}</td>
                  <td className="py-2 pr-4 text-slate-500">{u.email}</td>
                  <td className="py-2 pr-4">
                    <span className={`px-2 py-0.5 rounded-full text-xs ${u.role === 'ADMIN' ? 'bg-brand-100 text-brand-700 dark:bg-brand-950 dark:text-brand-300' : 'bg-slate-100 dark:bg-slate-800'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="py-2 pr-4">{u._count.resumes}</td>
                  <td className="py-2 text-slate-500">{new Date(u.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
