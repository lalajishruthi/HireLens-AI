import PDFDocument from 'pdfkit';
import { AnalysisResult } from './analysis.service';

export function generateAnalysisReportPDF(
  analysis: AnalysisResult,
  meta: { fileName: string; targetRole: string; candidateName?: string | null }
): PDFKit.PDFDocument {
  const doc = new PDFDocument({ margin: 50 });

  doc.fontSize(22).fillColor('#4f46e5').text('HireLens — Resume Analysis Report', { align: 'left' });
  doc.moveDown(0.5);
  doc.fontSize(10).fillColor('#666').text(`Generated on ${new Date().toLocaleString()}`);
  if (meta.candidateName) doc.text(`Candidate: ${meta.candidateName}`);
  doc.text(`File: ${meta.fileName}`);
  doc.text(`Target Role: ${meta.targetRole}`);
  doc.moveDown();

  doc.fontSize(14).fillColor('#000').text(`Resume Score: ${analysis.resumeScore} / 100`);
  doc.text(`ATS Compatibility Score: ${analysis.atsScore} / 100`);
  doc.moveDown();

  const section = (title: string, items: string[]) => {
    doc.fontSize(13).fillColor('#4f46e5').text(title);
    doc.moveDown(0.2);
    doc.fontSize(10).fillColor('#333');
    if (items.length === 0) {
      doc.text('None detected.');
    } else {
      items.forEach((item) => doc.text(`• ${item}`));
    }
    doc.moveDown();
  };

  section('Skills Detected', analysis.skillsDetected);
  section('Missing Skills', analysis.missingSkills);
  section('Strengths', analysis.strengths);
  section('Weaknesses', analysis.weaknesses);
  section('Missing Sections', analysis.missingSections);
  section('Grammar & Formatting Issues', analysis.grammarIssues);
  section('Keyword Optimization Suggestions', analysis.keywordSuggestions);
  section('Recommendations', analysis.recommendations);

  doc.fontSize(13).fillColor('#4f46e5').text('Suggested Summary');
  doc.fontSize(10).fillColor('#333').text(analysis.suggestedSummary);

  doc.end();
  return doc;
}
