import { useState, useCallback, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { UploadCloud, FileText, X, CheckCircle2, AlertCircle } from 'lucide-react';
import { api } from '../lib/api';
import CreatableSelect from 'react-select/creatable';

export default function Upload() {
  const navigate = useNavigate();
  const [file, setFile] = useState<File | null>(null);
  const [targetRole, setTargetRole] = useState('Software Engineer');
  const [roles, setRoles] = useState<string[]>([]);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    api.get('/meta/roles').then((res) => setRoles(res.data.data)).catch(() => setRoles(['Software Engineer', 'Data Analyst', 'Data Scientist']));
  }, []);

  const onDrop = useCallback((accepted: File[]) => {
    if (accepted[0]) {
      setFile(accepted[0]);
      setStatus('idle');
      setErrorMsg('');
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    maxFiles: 1,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    },
    maxSize: 5 * 1024 * 1024,
  });

  async function handleAnalyze() {
    if (!file) return;
    setStatus('uploading');
    setProgress(0);
    setErrorMsg('');

    const formData = new FormData();
    formData.append('resume', file);
    formData.append('targetRole', targetRole);

    try {
      const res = await api.post('/resumes/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (e) => {
          if (e.total) setProgress(Math.round((e.loaded / e.total) * 100));
        },
      });
      setStatus('success');
      const resumeId = res.data.data.resume.id;
      setTimeout(() => navigate(`/dashboard/${resumeId}`), 600);
    } catch (err: any) {
      setStatus('error');
      setErrorMsg(err.response?.data?.message || 'Upload failed. Please try again.');
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-16">
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold mb-2">Upload your resume</h1>
        <p className="text-slate-500 mb-8">PDF or DOCX, up to 5MB. We'll analyze it against your target role.</p>

        <div className="mb-6">
  <label className="block text-sm font-medium mb-1.5">
    Target Role
  </label>

  <CreatableSelect
    options={roles.map((r) => ({
      value: r,
      label: r,
    }))}
    value={{
      value: targetRole,
      label: targetRole,
    }}
    onChange={(selected) => setTargetRole(selected?.value || '')}
    placeholder="Search or type any job role..."
    isClearable
  />
</div>
        <div
          {...getRootProps()}
          className={`card border-2 border-dashed p-10 text-center cursor-pointer transition-colors ${
            isDragActive ? 'border-brand-500 bg-brand-50 dark:bg-brand-950/30' : 'border-slate-300 dark:border-slate-700'
          }`}
        >
          <input {...getInputProps()} />
          {!file ? (
            <div className="flex flex-col items-center gap-3">
              <UploadCloud className="w-10 h-10 text-slate-400" />
              <p className="font-medium">Drag & drop your resume here</p>
              <p className="text-sm text-slate-400">or click to browse (PDF, DOCX)</p>
            </div>
          ) : (
            <div className="flex items-center justify-between bg-slate-50 dark:bg-slate-800 rounded-xl p-4">
              <div className="flex items-center gap-3">
                <FileText className="w-6 h-6 text-brand-600" />
                <div className="text-left">
                  <p className="font-medium text-sm">{file.name}</p>
                  <p className="text-xs text-slate-400">{(file.size / 1024).toFixed(0)} KB</p>
                </div>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setFile(null);
                }}
                className="p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {status === 'uploading' && (
          <div className="mt-4">
            <div className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
              <motion.div className="h-full bg-brand-600" animate={{ width: `${progress}%` }} />
            </div>
            <p className="text-xs text-slate-400 mt-1">Uploading & analyzing... {progress}%</p>
          </div>
        )}

        {status === 'success' && (
          <div className="mt-4 flex items-center gap-2 text-green-600 text-sm">
            <CheckCircle2 className="w-4 h-4" /> Analysis complete! Redirecting...
          </div>
        )}

        {status === 'error' && (
          <div className="mt-4 flex items-center gap-2 text-red-600 text-sm">
            <AlertCircle className="w-4 h-4" /> {errorMsg}
          </div>
        )}

        <button onClick={handleAnalyze} disabled={!file || status === 'uploading'} className="btn-primary w-full mt-6">
          {status === 'uploading' ? 'Analyzing...' : 'Analyze Resume'}
        </button>
      </motion.div>
    </div>
  );
}
