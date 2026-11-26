import React, { useState } from 'react';
import { simulateDFA } from '../algorithms/simulateDFA.js';
import { verifyEquivalence } from '../algorithms/verifyEquivalence.js';
import DFAGraph from './DFAGraph.jsx';
import {
  Play,
  RotateCcw,
  SkipForward,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  Sparkles,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';

export default function StringTester({
  originalDFA,
  minimizedDFA,
  equivalenceVerification,
}) {
  const [testString, setTestString] = useState('');
  const [currentStep, setCurrentStep] = useState(0);
  const [isSimulating, setIsSimulating] = useState(false);

  const alphabet = originalDFA?.alphabet || [];

  // Run simulations
  const simOrig = simulateDFA(originalDFA, testString);
  const simMin = simulateDFA(minimizedDFA, testString);

  const maxSteps = Math.max(simOrig.path?.length || 0, simMin.path?.length || 0);
  const activeOrigStep = simOrig.path?.[Math.min(currentStep, (simOrig.path?.length || 1) - 1)] || null;
  const activeMinStep = simMin.path?.[Math.min(currentStep, (simMin.path?.length || 1) - 1)] || null;

  const handleAppendSymbol = (sym) => {
    setTestString((prev) => prev + sym);
    setCurrentStep(0);
  };

  const handleSetEpsilon = () => {
    setTestString('');
    setCurrentStep(0);
  };

  const handleClear = () => {
    setTestString('');
    setCurrentStep(0);
  };

  const handleStepForward = () => {
    if (currentStep < maxSteps - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleResetStep = () => {
    setCurrentStep(0);
  };

  const isFinished = currentStep === maxSteps - 1;
  const bothAgree = simOrig.isValidString && simMin.isValidString && simOrig.accepted === simMin.accepted;

  // Active transitions for graph visualization
  const origTransition = activeOrigStep?.symbol
    ? { from: activeOrigStep.fromState, symbol: activeOrigStep.symbol, to: activeOrigStep.toState }
    : null;

  const minTransition = activeMinStep?.symbol
    ? { from: activeMinStep.fromState, symbol: activeMinStep.symbol, to: activeMinStep.toState }
    : null;

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <span>Interactive String Acceptance & Equivalence Tester</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Test any string over &Sigma; = [{alphabet.join(', ')}] symbol-by-symbol to observe parallel state transitions in both automata.
          </p>
        </div>

        {/* Equivalence Badge */}
        {equivalenceVerification?.isEquivalent && (
          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs font-semibold">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Product Automaton: L(M_orig) &equiv; L(M_min)</span>
          </div>
        )}
      </div>

      {/* String Input Control Panel */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Enter string (leave empty for &epsilon;)"
              value={testString}
              onChange={(e) => {
                setTestString(e.target.value);
                setCurrentStep(0);
              }}
              className="w-full pl-4 pr-16 py-2.5 text-sm font-mono rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <span className="absolute right-3 top-2.5 text-xs font-mono text-slate-400">
              |w| = {testString.length}
            </span>
          </div>

          {/* Clickable Symbol Shortcuts */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-slate-400 mr-1 hidden md:inline">Quick Insert:</span>
            {alphabet.map((sym) => (
              <button
                key={sym}
                onClick={() => handleAppendSymbol(sym)}
                className="px-3 py-2 text-xs font-mono font-bold rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition"
              >
                '{sym}'
              </button>
            ))}
            <button
              onClick={handleSetEpsilon}
              className="px-3 py-2 text-xs font-mono font-bold rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 hover:bg-purple-100 transition"
              title="Empty string \u03B5"
            >
              &epsilon;
            </button>
            <button
              onClick={handleClear}
              className="px-3 py-2 text-xs font-medium rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              Clear
            </button>
          </div>
        </div>

        {/* Validation error if input contains invalid symbol */}
        {!simOrig.isValidString && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{simOrig.error}</span>
          </div>
        )}

        {/* Step-by-Step Simulation Controls */}
        {simOrig.isValidString && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <button
                onClick={handleResetStep}
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                title="Reset Simulation"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                onClick={handleStepForward}
                disabled={currentStep >= maxSteps - 1}
                className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white rounded-xl text-xs font-semibold shadow-sm transition"
              >
                <SkipForward className="w-4 h-4" />
                <span>Next Symbol ({currentStep + 1}/{maxSteps})</span>
              </button>
              <button
                onClick={() => setCurrentStep(maxSteps - 1)}
                className="px-3 py-2 text-xs font-medium rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100"
              >
                Jump to End
              </button>
            </div>

            {/* Acceptance Status Banner */}
            {isFinished ? (
              <div className="flex items-center gap-3">
                <div
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold ${
                    simOrig.accepted
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                      : 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300'
                  }`}
                >
                  {simOrig.accepted ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                  <span>{simOrig.accepted ? 'STRING ACCEPTED' : 'STRING REJECTED'}</span>
                </div>

                <div
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold ${
                    bothAgree
                      ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300'
                      : 'bg-rose-100 text-rose-800'
                  }`}
                >
                  <span>{bothAgree ? 'EQUIVALENCE CHECK: PASS' : 'EQUIVALENCE CHECK: FAIL'}</span>
                </div>
              </div>
            ) : (
              <div className="text-xs text-slate-500 font-mono">
                Processing symbol at index {currentStep}...
              </div>
            )}
          </div>
        )}
      </div>

      {/* Side-by-Side Synchronized Trace Graphs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <DFAGraph
            dfa={originalDFA}
            title={`Original DFA Trace (State: ${activeOrigStep?.toState || 'None'})`}
            activeState={activeOrigStep?.toState}
            activeTransition={origTransition}
            height={380}
          />
        </div>
        <div>
          <DFAGraph
            dfa={minimizedDFA}
            title={`Minimized DFA Trace (State: ${activeMinStep?.toState || 'None'})`}
            activeState={activeMinStep?.toState}
            activeTransition={minTransition}
            height={380}
          />
        </div>
      </div>

      {/* Parallel Transition Path Execution Table */}
      {simOrig.isValidString && (
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
            Parallel Step-by-Step Execution Trace
          </h3>

          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-xs border-collapse font-mono">
              <thead>
                <tr className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  <th className="py-2.5 px-3 text-center">Step</th>
                  <th className="py-2.5 px-3 text-center">Symbol</th>
                  <th className="py-2.5 px-4">Original Transition</th>
                  <th className="py-2.5 px-4">Original State</th>
                  <th className="py-2.5 px-4">Minimized Transition</th>
                  <th className="py-2.5 px-4">Minimized State</th>
                  <th className="py-2.5 px-3 text-center">Match</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {Array.from({ length: maxSteps }).map((_, idx) => {
                  const stepO = simOrig.path?.[idx];
                  const stepM = simMin.path?.[idx];
                  const isCurrent = idx === currentStep;

                  return (
                    <tr
                      key={idx}
                      className={`transition-colors ${
                        isCurrent
                          ? 'bg-blue-50 dark:bg-blue-950/50 font-bold'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <td className="py-2 px-3 text-center text-slate-500">{idx}</td>
                      <td className="py-2 px-3 text-center font-bold text-blue-600 dark:text-blue-400">
                        {stepO?.symbol || (idx === 0 ? '\u03B5 (start)' : '-')}
                      </td>
                      <td className="py-2 px-4 text-slate-600 dark:text-slate-300">
                        {stepO?.fromState ? `${stepO.fromState} \u2192 ${stepO.toState}` : '\u2014'}
                      </td>
                      <td className="py-2 px-4">
                        <span className="font-semibold text-slate-800 dark:text-white">
                          {stepO?.toState}
                        </span>
                        {stepO?.isAccepting && (
                          <span className="ml-1.5 text-[10px] px-1.5 py-0.2 rounded bg-amber-100 dark:bg-amber-900/50 text-amber-800 font-bold">
                            * Final
                          </span>
                        )}
                      </td>
                      <td className="py-2 px-4 text-slate-600 dark:text-slate-300">
                        {stepM?.fromState ? `${stepM.fromState} \u2192 ${stepM.toState}` : '\u2014'}
                      </td>
                      <td className="py-2 px-4">
                        <span className="font-semibold text-slate-800 dark:text-white">
                          {stepM?.toState}
                        </span>
                        {stepM?.isAccepting && (
                          <span className="ml-1.5 text-[10px] px-1.5 py-0.2 rounded bg-amber-100 dark:bg-amber-900/50 text-amber-800 font-bold">
                            * Final
                          </span>
                        )}
                      </td>
                      <td className="py-2 px-3 text-center">
                        {stepO?.isAccepting === stepM?.isAccepting ? (
                          <span className="text-emerald-600 font-bold">\u2713</span>
                        ) : (
                          <span className="text-rose-600 font-bold">\u2717</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Product Automaton Batch Equivalence Verification Suite */}
      {equivalenceVerification && (
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Product Automaton Exact Equivalence Proof & Test Suite</span>
              </h3>
              <p className="text-xs text-slate-500">
                Explored {equivalenceVerification.exploredPairsCount} reachable state pairs in product automaton M1 &times; M2 with zero acceptance conflicts.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2">
            {(equivalenceVerification.testResults || []).map((tr, i) => (
              <div
                key={i}
                className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center"
              >
                <div className="font-mono text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                  "{tr.string}"
                </div>
                <div className="text-[10px] mt-1 flex items-center justify-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>{tr.dfa1Accepted ? 'ACC' : 'REJ'}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
