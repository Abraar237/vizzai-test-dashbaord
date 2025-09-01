
import React, { useState, useMemo, FC, useCallback } from 'react';
import ReactDOM from 'react-dom/client';
import { useStudentData } from './hooks/useStudentData';
import { StudentData, PerformanceChange } from './types';

// Utility Functions
const calculateAverage = (data: number[]) => data.length > 0 ? data.reduce((a, b) => a + b, 0) / data.length : 0;
const calculateStdDev = (data: number[], mean: number) => {
    const n = data.length;
    if (n < 2) return 0;
    const variance = data.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / (n - 1);
    return Math.sqrt(variance);
};
const getPerformanceChange = (pre: number, post: number): PerformanceChange => {
  if (post > pre) return PerformanceChange.Improved;
  if (post < pre) return PerformanceChange.Declined;
  return PerformanceChange.Maintained;
};

// Component: KpiCard
interface KpiCardProps {
  title: string;
  value: string;
  description?: string;
}
const KpiCard: FC<KpiCardProps> = ({ title, value, description }) => (
  <div className="bg-card border border-border p-6 rounded-lg shadow-lg">
    <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
    <p className="text-3xl font-bold text-foreground mt-2">{value}</p>
    {description && <p className="text-xs text-muted-foreground mt-1">{description}</p>}
  </div>
);

// Component: BarChart
interface BarChartProps {
    data: { label: string; value: number; color: string }[];
    title: string;
}
const BarChart: FC<BarChartProps> = ({ data, title }) => {
    const maxValue = useMemo(() => Math.max(...data.map(d => d.value), 0) * 1.1, [data]);

    return (
        <div className="bg-card border border-border p-6 rounded-lg shadow-lg h-[300px] flex flex-col">
            <h3 className="text-lg font-semibold text-card-foreground mb-4">{title}</h3>
            <div className="flex-grow flex space-x-4 items-end" aria-label={title}>
                {data.map(item => (
                    <div key={item.label} className="flex-1 flex flex-col items-center justify-end h-full">
                        <div
                            className="w-full rounded-t-md transition-all duration-500"
                            style={{ height: `${maxValue > 0 ? (item.value / maxValue) * 100 : 0}%`, backgroundColor: item.color }}
                            title={`${item.label}: ${item.value.toFixed(2)}`}
                            role="presentation"
                        ></div>
                        <p className="text-xs text-muted-foreground mt-2 text-center">{item.label}</p>
                    </div>
                ))}
            </div>
        </div>
    );
};

// Component: PerformanceDonutChart
interface PerformanceDonutChartProps {
    data: { [key in PerformanceChange]: number };
    total: number;
    onFilterChange: (filter: PerformanceChange | null) => void;
    activeFilter: PerformanceChange | null;
}

const PerformanceDonutChart: FC<PerformanceDonutChartProps> = ({ data, total, onFilterChange, activeFilter }) => {
    const segments = [
        { type: PerformanceChange.Improved, color: 'hsl(var(--success))', value: data.Improved },
        { type: PerformanceChange.Maintained, color: 'hsl(var(--warning))', value: data.Maintained },
        { type: PerformanceChange.Declined, color: 'hsl(var(--danger))', value: data.Declined },
    ];

    let cumulativePercentage = 0;
    const conicGradient = segments.map(seg => {
        const percentage = total > 0 ? (seg.value / total) * 100 : 0;
        const start = cumulativePercentage;
        cumulativePercentage += percentage;
        return `${seg.color} ${start}% ${cumulativePercentage}%`;
    }).join(', ');
    
    return (
        <div className="bg-card border border-border p-6 rounded-lg shadow-lg h-full">
            <h3 className="text-lg font-semibold text-card-foreground mb-4">Performance Change (Pre to Post)</h3>
            <div className="flex flex-col md:flex-row items-center gap-6">
                <div className="relative w-40 h-40 rounded-full" style={{ background: `conic-gradient(${conicGradient})` }} role="img" aria-label="Donut chart showing performance change distribution">
                    <div className="absolute inset-2 bg-card rounded-full flex items-center justify-center">
                        <span className="text-2xl font-bold">{total}</span>
                    </div>
                </div>
                <div className="flex flex-col gap-2">
                    {segments.map(seg => (
                        <div 
                            key={seg.type}
                            onClick={() => onFilterChange(seg.type === activeFilter ? null : seg.type)}
                            className={`flex items-center gap-2 cursor-pointer p-2 rounded-md transition-colors ${activeFilter === seg.type ? 'bg-muted' : 'hover:bg-accent/50'}`}
                            aria-pressed={activeFilter === seg.type}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onFilterChange(seg.type === activeFilter ? null : seg.type)}
                        >
                            <span className="w-4 h-4 rounded-full" style={{ backgroundColor: seg.color }}></span>
                            <span>{seg.type}</span>
                            <span className="font-semibold text-foreground">{seg.value}</span>
                            <span className="text-muted-foreground">({total > 0 ? ((seg.value / total) * 100).toFixed(1) : 0}%)</span>
                        </div>
                    ))}
                    {activeFilter && (
                         <button onClick={() => onFilterChange(null)} className="text-sm text-primary hover:underline mt-2">
                            Clear Filter
                         </button>
                    )}
                </div>
            </div>
        </div>
    );
};


// Component: StudentsTable
type SortableKeys = keyof StudentData | 'performanceChange';
type SortConfig = { key: SortableKeys; direction: 'ascending' | 'descending'; };
interface StudentsTableProps {
    students: (StudentData & { performanceChange: PerformanceChange })[];
    sortConfig: SortConfig | null;
    requestSort: (key: SortableKeys) => void;
}

const SortableHeader: FC<{ children: React.ReactNode; onClick: () => void; sortConfig: SortConfig | null; columnKey: SortableKeys }> = ({ children, onClick, sortConfig, columnKey }) => {
    const isSorted = sortConfig?.key === columnKey;
    const directionIcon = isSorted ? (sortConfig.direction === 'ascending' ? '▲' : '▼') : '';

    return (
        <th scope="col" onClick={onClick} className="p-3 text-left font-semibold text-muted-foreground cursor-pointer hover:bg-accent transition-colors" aria-sort={isSorted ? sortConfig.direction : 'none'}>
            {children} <span className="text-xs">{directionIcon}</span>
        </th>
    );
}

const PerformanceBadge: FC<{ change: PerformanceChange }> = ({ change }) => {
    const baseClasses = "px-2 py-1 text-xs font-semibold rounded-full";
    const colorClasses = {
        [PerformanceChange.Improved]: "bg-success/20 text-success",
        [PerformanceChange.Declined]: "bg-danger/20 text-danger",
        [PerformanceChange.Maintained]: "bg-warning/20 text-warning",
    };
    return <span className={`${baseClasses} ${colorClasses[change]}`}>{change}</span>;
};

const StudentsTable: FC<StudentsTableProps> = ({ students, sortConfig, requestSort }) => {
    const [copiedEmail, setCopiedEmail] = useState<string | null>(null);

    const handleCopyClick = (email: string) => {
        navigator.clipboard.writeText(email).then(() => {
            setCopiedEmail(email);
            setTimeout(() => setCopiedEmail(null), 2000);
        }).catch(err => console.error('Could not copy email: ', err));
    };

    return (
        <div className="bg-card border border-border rounded-lg shadow-lg overflow-hidden mt-8">
            <div className="overflow-x-auto">
                <table className="w-full text-sm">
                    <thead className="bg-muted/50">
                        <tr>
                            <SortableHeader sortConfig={sortConfig} onClick={() => requestSort('studentName')} columnKey="studentName">Student</SortableHeader>
                            <SortableHeader sortConfig={sortConfig} onClick={() => requestSort('preTestScore')} columnKey="preTestScore">Pre-test</SortableHeader>
                            <SortableHeader sortConfig={sortConfig} onClick={() => requestSort('postTestScore')} columnKey="postTestScore">Post-test</SortableHeader>
                            <SortableHeader sortConfig={sortConfig} onClick={() => requestSort('retentionTestScore')} columnKey="retentionTestScore">Retention</SortableHeader>
                            <SortableHeader sortConfig={sortConfig} onClick={() => requestSort('performanceChange')} columnKey="performanceChange">Change</SortableHeader>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                        {students.map((student) => (
                            <tr key={student.email} className={`hover:bg-accent/50 transition-colors ${student.retentionImputed ? 'bg-muted/20' : ''}`}>
                                <td className="p-3 whitespace-nowrap">
                                    <div className="flex items-center">
                                      <div className="font-medium text-foreground">{student.studentName}</div>
                                      {student.retentionImputed && <span className="text-primary opacity-60 ml-1" title="Retention score imputed">*</span>}
                                    </div>
                                    <div className="flex items-center gap-1 mt-1">
                                      <div className="text-xs text-muted-foreground">{student.email}</div>
                                      <button 
                                          onClick={() => handleCopyClick(student.email)}
                                          className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent focus:outline-none focus:ring-2 focus:ring-accent-foreground"
                                          aria-label={`Copy email ${student.email}`}
                                          title="Copy email"
                                      >
                                          {copiedEmail === student.email ? (
                                              <svg xmlns="http://www.w.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-foreground"><polyline points="20 6 9 17 4 12"></polyline></svg>
                                          ) : (
                                              <svg xmlns="http://www.w.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                                          )}
                                      </button>
                                    </div>
                                </td>
                                <td className="p-3 text-muted-foreground">{student.preTestScore.toFixed(2)}</td>
                                <td className="p-3 text-foreground font-medium">{student.postTestScore.toFixed(2)}</td>
                                <td className="p-3 text-muted-foreground">{student.retentionTestScore.toFixed(2)}</td>
                                <td className="p-3"><PerformanceBadge change={student.performanceChange} /></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

// Main App Component
const App = () => {
    const students = useStudentData();
    const [sortConfig, setSortConfig] = useState<SortConfig | null>(null);
    const [activeFilter, setActiveFilter] = useState<PerformanceChange | null>(null);

    const metrics = useMemo(() => {
        const preScores = students.map(s => s.preTestScore);
        const postScores = students.map(s => s.postTestScore);
        const preEngage = students.map(s => s.preTestEngagementSeconds);
        const postEngage = students.map(s => s.postTestEngagementSeconds);

        const avgPreScore = calculateAverage(preScores);
        const avgPostScore = calculateAverage(postScores);
        const avgRetentionScore = calculateAverage(students.map(s => s.retentionTestScore));

        const scoreDiff = avgPostScore - avgPreScore;
        const preStdDev = calculateStdDev(preScores, avgPreScore);
        const postStdDev = calculateStdDev(postScores, avgPostScore);
        const pooledStdDev = Math.sqrt(((preScores.length - 1) * preStdDev ** 2 + (postScores.length - 1) * postStdDev ** 2) / (preScores.length + postScores.length - 2));
        
        const cohensD = pooledStdDev > 0 ? scoreDiff / pooledStdDev : 0;
        const maxScore = 25;
        const normalizedGain = (avgPostScore - avgPreScore) / (maxScore - avgPreScore);

        return {
            totalStudents: students.length,
            avgPreScore,
            avgPostScore,
            avgRetentionScore,
            avgPreEngageMin: calculateAverage(preEngage) / 60,
            avgPostEngageMin: calculateAverage(postEngage) / 60,
            cohensD,
            normalizedGain,
        };
    }, [students]);

    const studentsWithChange = useMemo(() => {
        return students.map(s => ({
            ...s,
            performanceChange: getPerformanceChange(s.preTestScore, s.postTestScore),
        }));
    }, [students]);

    const performanceCounts = useMemo(() => {
        return studentsWithChange.reduce((acc, student) => {
            acc[student.performanceChange]++;
            return acc;
        }, { [PerformanceChange.Improved]: 0, [PerformanceChange.Declined]: 0, [PerformanceChange.Maintained]: 0 });
    }, [studentsWithChange]);

    const filteredStudents = useMemo(() => {
        if (!activeFilter) return studentsWithChange;
        return studentsWithChange.filter(s => s.performanceChange === activeFilter);
    }, [studentsWithChange, activeFilter]);

    const sortedStudents = useMemo(() => {
        let sortableStudents = [...filteredStudents];
        if (sortConfig !== null) {
            sortableStudents.sort((a, b) => {
                const aVal = a[sortConfig.key as keyof typeof a];
                const bVal = b[sortConfig.key as keyof typeof b];
                if (aVal < bVal) return sortConfig.direction === 'ascending' ? -1 : 1;
                if (aVal > bVal) return sortConfig.direction === 'ascending' ? 1 : -1;
                return 0;
            });
        }
        return sortableStudents;
    }, [filteredStudents, sortConfig]);

    const requestSort = useCallback((key: SortableKeys) => {
        let direction: 'ascending' | 'descending' = 'ascending';
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
            direction = 'descending';
        }
        setSortConfig({ key, direction });
    }, [sortConfig]);
    
    return (
        <div className="container mx-auto p-4 md:p-8">
            <header className="mb-8">
                <h1 className="text-4xl font-bold text-foreground">Student Performance Dashboard</h1>
                <p className="text-muted-foreground mt-2">Vizz-A tutor research analysis</p>
            </header>

            <main>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <KpiCard title="Total Participants" value={metrics.totalStudents.toString()} description={`${students.filter(s => s.retentionImputed).length} with imputed data`} />
                    <KpiCard title="Avg Pre-test Score" value={metrics.avgPreScore.toFixed(2)} description={`Out of 25`} />
                    <KpiCard title="Avg Post-test Score" value={metrics.avgPostScore.toFixed(2)} description={`Out of 25`} />
                    <KpiCard title="Avg Retention Score" value={metrics.avgRetentionScore.toFixed(2)} description={`Out of 25`} />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                    <KpiCard title="Learning Gain (Cohen's d)" value={metrics.cohensD.toFixed(3)} description="Effect size of intervention" />
                    <KpiCard title="Normalized Learning Gain" value={`${(metrics.normalizedGain * 100).toFixed(1)}%`} description="Accounts for ceiling effect" />
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mt-8">
                    <div className="lg:col-span-2">
                        <PerformanceDonutChart 
                            data={performanceCounts} 
                            total={students.length} 
                            onFilterChange={setActiveFilter}
                            activeFilter={activeFilter}
                        />
                    </div>
                    <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-6">
                       <BarChart 
                           title="Average Test Scores"
                           data={[
                               { label: 'Pre-test', value: metrics.avgPreScore, color: 'hsl(var(--muted))' },
                               { label: 'Post-test', value: metrics.avgPostScore, color: 'hsl(var(--primary))' },
                               { label: 'Retention', value: metrics.avgRetentionScore, color: 'hsl(var(--accent))' }
                           ]}
                       />
                       <BarChart 
                           title="Average Engagement Time (min)"
                           data={[
                               { label: 'Traditional', value: metrics.avgPreEngageMin, color: 'hsl(var(--muted))' },
                               { label: 'AI-Enhanced', value: metrics.avgPostEngageMin, color: 'hsl(var(--primary))' }
                           ]}
                       />
                    </div>
                </div>
                
                <StudentsTable students={sortedStudents} sortConfig={sortConfig} requestSort={requestSort} />
            </main>
        </div>
    );
};

const root = ReactDOM.createRoot(document.getElementById('root')!);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
