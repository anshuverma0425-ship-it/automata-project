import React from 'react';
import DFAGraph from './DFAGraph.jsx';
import TransitionTable from './TransitionTable.jsx';
import {
  Download,
  FileSpreadsheet,
  FileText,
  Printer,
  CheckCircle2,
  TrendingDown,
  Layers,
  ArrowRight,
} from 'lucide-react';
import {
  exportDFAToJSON,
  exportTransitionTableToCSV,
  exportMinimizationSummaryText,
} from '../utils/exportUtils.js';

export default function ComparisonView({
  originalDFA,
  tableFillingResult,
  equivalenceVerification,
}) {
  const { minimizedDFA, unreachableStates, equivalenceClasses } = tableFillingResult || {};

  if (!minimizedDFA) {
    return (
      <div className="p-12 text-center text-slate-400">
        Run minimization to compare automata.
      </div>
    );
  }

  const origCount = originalDFA.states.length;
  const minCount = minimizedDFA.states.length;
  const unreachableCount = (unreachableStates || []).length;
  const reduction = minimizedDFA.reductionPercentage || 0;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Top Banner with Reduction Metrics */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300">
              Comparative Analysis
            </span>
            {equivalenceVerification?.isEquivalent && (
              <span className="flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Language Equivalence Mathematically Proven</span>
              </span>
            )}
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-1">
            Original DFA vs. Minimized DFA
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Both DFAs accept the exact same regular language L(M) with minimal state complexity.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => exportDFAToJSON(minimizedDFA, 'minimized-dfa.json')}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold transition"
            title="Export Minimized DFA JSON"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </button>
          <button
            onClick={() => exportTransitionTableToCSV(minimizedDFA, 'minimized-table.csv')}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold transition"
            title="Export Minimized Transition Table CSV"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={() => exportMinimizationSummaryText(tableFillingResult)}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold transition"
            title="Download Full Summary Report"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Download Report</span>
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-sm transition"
            title="Print Clean Report"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print View</span>
          </button>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="text-xs text-slate-500 font-medium">Original States</div>
          <div className="text-2xl font-bold font-mono text-slate-800 dark:text-slate-100 mt-1">
            {origCount}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">Initial input DFA</div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="text-xs text-slate-500 font-medium">Unreachable Pruned</div>
          <div className="text-2xl font-bold font-mono text-rose-600 dark:text-rose-400 mt-1">
            {unreachableCount}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">Cannot be reached from q0</div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="text-xs text-slate-500 font-medium">Minimized States</div>
          <div className="text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-1">
            {minCount}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">{equivalenceClasses?.length} equivalence classes</div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="text-xs text-slate-500 font-medium">State Reduction</div>
          <div className="text-2xl font-bold font-mono text-blue-600 dark:text-blue-400 mt-1 flex items-center gap-1">
            <TrendingDown className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <span>{reduction}%</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">Reduction percentage</div>
        </div>
      </div>

      {/* Side-by-Side Transition Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <TransitionTable
            dfa={originalDFA}
            title={`Original Transition Table (${origCount} States)`}
          />
        </div>
        <div>
          <TransitionTable
            dfa={minimizedDFA}
            title={`Minimized Transition Table (${minCount} States)`}
          />
        </div>
      </div>

      {/* Side-by-Side Visual Automata Graphs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <DFAGraph
            dfa={originalDFA}
            title="Original DFA Graph"
            unreachableStates={unreachableStates || []}
            height={440}
          />
        </div>
        <div>
          <DFAGraph
            dfa={minimizedDFA}
            title="Minimized Canonical DFA Graph"
            height={440}
          />
        </div>
      </div>

      {/* Merged States & Mathematical Justification Details */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <Layers className="w-4 h-4 text-blue-600" />
          <span>Equivalence Classes & Merging Details</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {(equivalenceClasses || []).map((cls, idx) => {
            const isMerged = cls.length > 1;
            const newName = cls.length === 1 ? cls[0] : `{${cls.join(',')}}`;
            const isStart = cls.includes(originalDFA.startState);
            const isFinal = cls.some((s) => originalDFA.finalStates.includes(s));

            return (
              <div
                key={idx}
                className={`p-3.5 rounded-xl border ${
                  isMerged
                    ? 'bg-blue-50/50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800/60'
                    : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-mono font-bold text-sm text-slate-900 dark:text-white">
                    {newName}
                  </span>
                  <div className="flex items-center gap-1">
                    {isStart && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 font-bold">
                        Start
                      </span>
                    )}
                    {isFinal && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-bold">
                        Final
                      </span>
                    )}
                  </div>
                </div>

                <div className="text-xs text-slate-500">
                  {isMerged ? (
                    <span>
                      Merged {cls.length} equivalent states: <strong className="font-mono text-slate-700 dark:text-slate-300">{cls.join(', ')}</strong>. No input string can distinguish them.
                    </span>
                  ) : (
                    <span>Single state: distinguishes its own unique regular language.</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
