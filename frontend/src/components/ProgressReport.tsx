import React, { useState } from 'react';
import { useReports } from '../hooks/useWeightManager';
import { jsPDF } from 'jspdf';
import Papa from 'papaparse';

export const ProgressReport: React.FC = () => {
  const { weekly, monthly, generateReport, isGenerating } = useReports();

  const [type, setType] = useState('WEEKLY');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [selectedReport, setSelectedReport] = useState<any | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!type || !fromDate || !toDate) return;

    const r = await generateReport({ type, fromDate, toDate });
    setSelectedReport(r);
  };

  const handleExportCsv = (report: any) => {
    const dataRow = {
      ReportId: report.id,
      Type: report.type,
      FromDate: report.fromDate,
      ToDate: report.toDate,
      StartingWeight: report.data.startingWeight,
      EndingWeight: report.data.endingWeight,
      WeightChange: report.data.weightChange,
      AverageCalories: report.data.averageCaloriesConsumed,
      TotalCaloriesBurned: report.data.totalCaloriesBurned,
      AverageWaterGlasses: report.data.averageWaterGlasses,
      AverageSteps: report.data.averageSteps,
      AverageMood: report.data.averageMood,
      AverageSleep: report.data.averageSleepHours,
    };

    const csv = Papa.unparse([dataRow]);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `progress-report-${report.id}.csv`;
    link.click();
  };

  const handleExportPdf = (report: any) => {
    const doc = new jsPDF();
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(22);
    doc.setTextColor(34, 197, 94); // Primary green
    doc.text('Weight Management Report', 14, 20);

    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.text(`Generated on ${new Date().toLocaleDateString()}`, 14, 28);
    doc.setDrawColor(226, 232, 240);
    doc.line(14, 32, 196, 32);

    doc.setFontSize(14);
    doc.setTextColor(15, 23, 42);
    doc.text('Period Details', 14, 42);
    doc.setFontSize(11);
    doc.text(`Type: ${report.type}`, 14, 50);
    doc.text(`Range: ${new Date(report.fromDate).toLocaleDateString()} to ${new Date(report.toDate).toLocaleDateString()}`, 14, 56);

    doc.setFontSize(14);
    doc.text('Aggregated Statistics', 14, 72);
    doc.setFontSize(11);
    doc.text(`Weight Logged: Starting ${report.data.startingWeight} kg -> Ending ${report.data.endingWeight} kg`, 14, 80);
    doc.text(`Net Weight Change: ${report.data.weightChange} kg`, 14, 86);
    doc.text(`Average Daily Intake: ${report.data.averageCaloriesConsumed} kcal`, 14, 92);
    doc.text(`Total Active Calories Burned: ${report.data.totalCaloriesBurned} kcal`, 14, 98);
    doc.text(`Average Hydration: ${report.data.averageWaterGlasses} glasses/day`, 14, 104);
    doc.text(`Average Movement: ${report.data.averageSteps} steps/day`, 14, 110);
    doc.text(`Average Wellness: Mood ${report.data.averageMood}/5 | Sleep ${report.data.averageSleepHours} hours`, 14, 116);

    doc.save(`progress-report-${report.id}.pdf`);
  };

  const activeList = type === 'WEEKLY' ? weekly : monthly;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      <div>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 700, marginBottom: '6px' }}>Progress Reports</h1>
        <p style={{ color: 'var(--text-sub)', fontSize: '0.95rem' }}>Aggregate your data and generate PDF or CSV summary reports.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
        {/* Generate report card */}
        <div className="card">
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '16px' }}>Generate New Report</h3>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Report Period Type</label>
              <select className="form-select" value={type} onChange={(e) => setType(e.target.value)}>
                <option value="WEEKLY">Weekly</option>
                <option value="MONTHLY">Monthly</option>
              </select>
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">From Date</label>
              <input type="date" className="form-input" value={fromDate} onChange={(e) => setFromDate(e.target.value)} required />
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">To Date</label>
              <input type="date" className="form-input" value={toDate} onChange={(e) => setToDate(e.target.value)} required />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '8px' }} disabled={isGenerating}>
              {isGenerating ? 'Compiling Data...' : 'Compile Report'}
            </button>
          </form>
        </div>

        {/* Selected Report Details */}
        <div className="card">
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '16px' }}>Report Metrics Summary</h3>
          {selectedReport ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-sub)' }}>
                Range: {new Date(selectedReport.fromDate).toLocaleDateString()} to {new Date(selectedReport.toDate).toLocaleDateString()}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div style={{ padding: '8px', backgroundColor: 'var(--bg-app)', borderRadius: '6px' }}>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-sub)' }}>WEIGHT DIFF</div>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{selectedReport.data.weightChange} kg</div>
                </div>
                <div style={{ padding: '8px', backgroundColor: 'var(--bg-app)', borderRadius: '6px' }}>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-sub)' }}>AVG CALORIES</div>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{selectedReport.data.averageCaloriesConsumed} kcal</div>
                </div>
                <div style={{ padding: '8px', backgroundColor: 'var(--bg-app)', borderRadius: '6px' }}>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-sub)' }}>AVG STEPS</div>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{selectedReport.data.averageSteps.toLocaleString()}</div>
                </div>
                <div style={{ padding: '8px', backgroundColor: 'var(--bg-app)', borderRadius: '6px' }}>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-sub)' }}>AVG WATER</div>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{selectedReport.data.averageWaterGlasses} gl.</div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                <button className="btn btn-primary" onClick={() => handleExportPdf(selectedReport)} style={{ flex: 1, padding: '8px' }}>
                  Export PDF
                </button>
                <button className="btn btn-secondary" onClick={() => handleExportCsv(selectedReport)} style={{ flex: 1, padding: '8px' }}>
                  Export CSV
                </button>
              </div>
            </div>
          ) : (
            <p style={{ color: 'var(--text-sub)', fontSize: '0.9rem', textAlign: 'center', padding: '40px 0' }}>
              Select a report from history or generate a new one to view details.
            </p>
          )}
        </div>
      </div>

      {/* Report History List */}
      <div className="card">
        <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '16px' }}>Report Archives</h3>
        {activeList.length === 0 ? (
          <p style={{ color: 'var(--text-sub)', fontSize: '0.9rem' }}>No archived reports found for this type.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {activeList.map((r: any) => (
              <div
                key={r.id}
                onClick={() => setSelectedReport(r)}
                style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '12px 16px', borderBottom: '0.5px solid var(--border)',
                  cursor: 'pointer', borderRadius: '8px',
                  backgroundColor: selectedReport?.id === r.id ? 'rgba(34, 197, 94, 0.05)' : 'transparent',
                  transition: 'background 0.2s'
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>
                    {new Date(r.fromDate).toLocaleDateString()} – {new Date(r.toDate).toLocaleDateString()}
                  </div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-sub)' }}>
                    Weight change: {r.data.weightChange} kg | Daily steps: {r.data.averageSteps.toLocaleString()}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button className="btn btn-secondary btn-sm" onClick={(e) => { e.stopPropagation(); handleExportPdf(r); }} style={{ padding: '4px 8px', fontSize: '0.75rem' }}>
                    PDF
                  </button>
                  <button className="btn btn-secondary btn-sm" onClick={(e) => { e.stopPropagation(); handleExportCsv(r); }} style={{ padding: '4px 8px', fontSize: '0.75rem' }}>
                    CSV
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
