import React from 'react';
import {
  Sparkles,
  ArrowRight,
  GitMerge,
  Edit3,
  PlayCircle,
  BookOpen,
  CheckCircle2,
  Cpu,
  Layers,
  Zap,
} from 'lucide-react';
import DFAGraph from '../components/DFAGraph.jsx';
import { SAMPLE_DFAS } from '../data/sampleDFAs.js';

export default function Dashboard({
  currentDFA,
  tableFillingResult,
  onNavigate,
  onLoadSample,
}) {
  const minDFA = tableFillingResult?.minimizedDFA;

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-700 via-indigo-700 to-slate-900 text-white p-8 sm:p-12 shadow-xl">
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-xs font-semibold text-blue-200 border border-white/10">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Interactive Automata Theory Learning Platform</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white leading-tight">
            DFA Minimization Simulator
          </h1>

          <p className="text-sm sm:text-base text-blue-100/90 leading-relaxed max-w-2xl">
            Understand how Deterministic Finite Automata are reduced to their canonical minimal state count without changing the regular language they accept. Step through Myhill-Nerode table-filling and Hopcroft partition refinement with visual mathematical proofs.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-4">
            <button
              onClick={() => onNavigate('minimize')}
              className="flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-blue-900 hover:bg-blue-50 font-bold text-xs sm:text-sm shadow-lg shadow-black/20 transition-all hover:scale-105"
            >
              <GitMerge className="w-4 h-4 text-blue-600" />
              <span>Start Minimization Workspace</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => onNavigate('editor')}
              className="flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-semibold text-xs sm:text-sm backdrop-blur-md transition"
            >
              <Edit3 className="w-4 h-4" />
              <span>Create / Edit Custom DFA</span>
            </button>
          </div>
        </div>

        {/* Decorative background grid and circles */}
        <div className="absolute right-0 top-0 bottom-0 w-1/2 opacity-10 pointer-events-none hidden lg:block">
          <div className="w-full h-full bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />
        </div>
      </div>

      {/* Feature Highlights Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div
          onClick={() => onNavigate('editor')}
          className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:border-blue-500 dark:hover:border-blue-500 transition-all cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <Edit3 className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-900 dark:text-white text-base">
            DFA Editor & Validation
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
            Define states, alphabet, transitions, and accepting states visually or via JSON with real-time determinism validation.
          </p>
        </div>

        <div
          onClick={() => onNavigate('minimize')}
          className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:border-blue-500 dark:hover:border-blue-500 transition-all cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <GitMerge className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-900 dark:text-white text-base">
            Step-by-Step Minimizer
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
            Watch unreachable states get pruned, pair distinguishability tables fill, and equivalence classes merge stage by stage.
          </p>
        </div>

        <div
          onClick={() => onNavigate('tester')}
          className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:border-blue-500 dark:hover:border-blue-500 transition-all cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <PlayCircle className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-900 dark:text-white text-base">
            String Tester & Equivalence
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
            Step strings symbol-by-symbol across both automata with exact product automaton equivalence verification.
          </p>
        </div>
      </div>

      {/* Current Active Automaton Preview */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Active Workspace Automaton
            </span>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
              Current DFA Overview
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onNavigate('minimize')}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition"
            >
              <span>Minimization Steps</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onNavigate('compare')}
              className="px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition"
            >
              Compare Both
            </button>
          </div>
        </div>

        {/* Graph Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2">
            <DFAGraph dfa={currentDFA} title="Current DFA Diagram" height={360} />
          </div>

          {/* Quick Stats Card */}
          <div className="bg-slate-50 dark:bg-slate-800/60 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              DFA 5-Tuple Specifications
            </h4>

            <div className="space-y-3 text-xs font-mono">
              <div className="flex justify-between items-center py-1 border-b border-slate-200 dark:border-slate-700">
                <span className="text-slate-500 font-sans">States Q:</span>
                <span className="font-bold text-slate-800 dark:text-slate-100">
                  {'{'}{currentDFA.states.join(', ')}{'}'} ({currentDFA.states.length})
                </span>
              </div>

              <div className="flex justify-between items-center py-1 border-b border-slate-200 dark:border-slate-700">
                <span className="text-slate-500 font-sans">Alphabet &Sigma;:</span>
                <span className="font-bold text-slate-800 dark:text-slate-100">
                  {'{'}{currentDFA.alphabet.join(', ')}{'}'}
                </span>
              </div>

              <div className="flex justify-between items-center py-1 border-b border-slate-200 dark:border-slate-700">
                <span className="text-slate-500 font-sans">Start State q0:</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                  {currentDFA.startState}
                </span>
              </div>

              <div className="flex justify-between items-center py-1 border-b border-slate-200 dark:border-slate-700">
                <span className="text-slate-500 font-sans">Final States F:</span>
                <span className="font-bold text-amber-600 dark:text-amber-400">
                  {'{'}{currentDFA.finalStates.join(', ')}{'}'}
                </span>
              </div>

              {minDFA && (
                <div className="flex justify-between items-center py-1 pt-2">
                  <span className="text-slate-500 font-sans">Minimized State Count:</span>
                  <span className="font-bold text-blue-600 dark:text-blue-400 text-sm">
                    {minDFA.states.length} states ({minDFA.reductionPercentage}% saved)
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Preset Library Showcase */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Academic Example DFAs Library
            </h3>
            <p className="text-xs text-slate-500">
              Select any of the 10 built-in test automata designed for classroom demonstrations and edge case analysis.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {SAMPLE_DFAS.map((sample) => (
            <div
              key={sample.id}
              onClick={() => onLoadSample(sample.id)}
              className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-500 shadow-sm transition-all cursor-pointer group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-1">
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-blue-600 transition-colors">
                    {sample.name}
                  </h4>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                    {sample.dfa.states.length} &rarr; {sample.expectedMinStates} st
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  {sample.description}
                </p>
              </div>

              <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-blue-600 dark:text-blue-400 font-semibold">
                <span>Load Automaton</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
