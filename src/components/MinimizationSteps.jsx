import React, { useState, useEffect } from 'react';
import DistinguishabilityTable from './DistinguishabilityTable.jsx';
import DFAGraph from './DFAGraph.jsx';
import TransitionTable from './TransitionTable.jsx';
import {
  Play,
  Pause,
  SkipForward,
  SkipBack,
  RotateCcw,
  FastForward,
  CheckCircle,
  Layers,
  Sparkles,
  Info,
} from 'lucide-react';

export default function MinimizationSteps({
  tableFillingResult,
  partitionRefinementResult,
  algorithmMode, // 'table-filling' | 'partition-refinement'
  setAlgorithmMode,
}) {
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1500); // ms per step

  const activeResult = algorithmMode === 'table-filling' ? tableFillingResult : partitionRefinementResult;
  const steps = activeResult?.snapshots || activeResult?.steps || [];

  // Reset step index if algorithm switches or DFA changes
  useEffect(() => {
    setCurrentStepIdx(0);
    setIsPlaying(false);
  }, [algorithmMode, activeResult]);

  // Autoplay timer
  useEffect(() => {
    let timer = null;
    if (isPlaying) {
      timer = setInterval(() => {
        setCurrentStepIdx((prev) => {
          if (prev < steps.length - 1) {
            return prev + 1;
          } else {
            setIsPlaying(false);
            return prev;
          }
        });
      }, playbackSpeed);
    }
    return () => clearInterval(timer);
  }, [isPlaying, steps.length, playbackSpeed]);

  const currentStep = steps[currentStepIdx] || {};

  const handleNext = () => {
    if (currentStepIdx < steps.length - 1) {
      setCurrentStepIdx(currentStepIdx + 1);
    }
  };

  const handlePrev = () => {
    if (currentStepIdx > 0) {
      setCurrentStepIdx(currentStepIdx - 1);
    }
  };

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentStepIdx(0);
  };

  const handleJumpToEnd = () => {
    setIsPlaying(false);
    setCurrentStepIdx(steps.length - 1);
  };

  // Determine stage badge
  const getStageBadge = (type) => {
    switch (type) {
      case 'REACHABILITY':
        return { label: 'Stage A: Reachability', color: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300' };
      case 'TABLE_INIT':
      case 'INITIAL_PARTITION':
        return { label: 'Stage B: Base Initialization', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300' };
      case 'ROUND_START':
      case 'PAIR_MARKED':
      case 'GROUP_SPLIT':
      case 'ROUND_SUMMARY':
        return { label: 'Stage C: Equivalence Refinement', color: 'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300' };
      case 'EQUIVALENCE_CLASSES':
        return { label: 'Stage D: Equivalence Classes', color: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300' };
      case 'MINIMIZATION_COMPLETE':
      case 'PARTITION_COMPLETE':
      case 'COMPLETE':
        return { label: 'Stage E: Minimized DFA', color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300' };
      default:
        return { label: 'Algorithm Step', color: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300' };
    }
  };

  const badge = getStageBadge(currentStep.type);

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Workspace Header & Algorithm Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <span>Step-by-Step Minimization Workspace</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Follow each mathematical stage of the minimization algorithm with synchronized table and graph updates.
          </p>
        </div>

        {/* Algorithm Mode Switcher */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 font-medium hidden sm:inline">Algorithm:</span>
          <div className="bg-slate-100 dark:bg-slate-800 p-1 rounded-xl flex items-center">
            <button
              onClick={() => setAlgorithmMode('table-filling')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition ${
                algorithmMode === 'table-filling'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Table-Filling (Myhill-Nerode)
            </button>
            <button
              onClick={() => setAlgorithmMode('partition-refinement')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition ${
                algorithmMode === 'partition-refinement'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Partition Refinement (Moore)
            </button>
          </div>
        </div>
      </div>

      {/* Step Player Controls Bar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Playback Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleReset}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            title="Reset to Start"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={handlePrev}
            disabled={currentStepIdx === 0}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 transition"
            title="Previous Step"
          >
            <SkipBack className="w-4 h-4" />
          </button>
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-500/20 transition"
          >
            {isPlaying ? (
              <>
                <Pause className="w-4 h-4" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                <span>Play Animation</span>
              </>
            )}
          </button>
          <button
            onClick={handleNext}
            disabled={currentStepIdx === steps.length - 1}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 transition"
            title="Next Step"
          >
            <SkipForward className="w-4 h-4" />
          </button>
          <button
            onClick={handleJumpToEnd}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            title="Jump to Final Minimized Step"
          >
            <FastForward className="w-4 h-4" />
          </button>
        </div>

        {/* Step Progress Scrubber */}
        <div className="flex-1 w-full md:w-auto flex items-center gap-3">
          <span className="text-xs font-mono font-semibold text-slate-500 whitespace-nowrap">
            Step {currentStepIdx + 1} of {steps.length}
          </span>
          <input
            type="range"
            min={0}
            max={Math.max(0, steps.length - 1)}
            value={currentStepIdx}
            onChange={(e) => {
              setIsPlaying(false);
              setCurrentStepIdx(Number(e.target.value));
            }}
            className="w-full accent-blue-600 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg cursor-pointer"
          />
        </div>

        {/* Speed Selector */}
        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <span>Speed:</span>
          <select
            value={playbackSpeed}
            onChange={(e) => setPlaybackSpeed(Number(e.target.value))}
            className="bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 text-slate-700 dark:text-slate-300 focus:outline-none"
          >
            <option value={2200}>0.7x (Slow)</option>
            <option value={1500}>1x (Normal)</option>
            <option value={800}>2x (Fast)</option>
          </select>
        </div>
      </div>

      {/* Step Explanation Card */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${badge.color}`}>
              {badge.label}
            </span>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {currentStep.title || 'Processing Step'}
            </h3>
          </div>
          {currentStep.round !== undefined && (
            <span className="text-xs font-mono font-medium text-slate-500">
              Round {currentStep.round}
            </span>
          )}
        </div>

        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-sans">
          {currentStep.description}
        </p>

        {/* Step-specific metadata highlights */}
        {currentStep.activePair && (
          <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/60 text-xs flex flex-wrap items-center gap-4 text-blue-900 dark:text-blue-200">
            <div>
              Active Pair Checked: <span className="font-mono font-bold">{'{'}{currentStep.p}, {currentStep.q}{'}'}</span>
            </div>
            {currentStep.symbol && (
              <div>
                Distinguishing Symbol: <span className="font-mono font-bold">'{currentStep.symbol}'</span>
              </div>
            )}
            {currentStep.destPair && (
              <div>
                Destinations: <span className="font-mono font-bold">{'{'}{currentStep.destP}, {currentStep.destQ}{'}'}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Synchronized Visual Views */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Triangular Distinguishability Table OR Partition Viewer */}
        {algorithmMode === 'table-filling' ? (
          <DistinguishabilityTable
            states={activeResult.reachableDFA?.states || []}
            tableState={currentStep.tableState || {}}
            activePair={currentStep.activePair}
            destPair={currentStep.destPair}
          />
        ) : (
          /* Partition Refinement Viewer */
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Current State Partition (P)
                </span>
                <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300">
                  {(currentStep.partition || []).length} Equivalence Block(s)
                </span>
              </div>

              <div className="space-y-3">
                {(currentStep.partition || []).map((group, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-between"
                  >
                    <span className="text-xs font-bold text-slate-600 dark:text-slate-400">
                      Block {idx + 1}
                    </span>
                    <span className="font-mono text-sm font-bold text-blue-600 dark:text-blue-400">
                      {'{'}{group.join(', ')}{'}'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 text-xs text-slate-500">
              States in the same block currently cannot be distinguished by any string examined so far.
            </div>
          </div>
        )}

        {/* Right: Interactive Graph View */}
        <div>
          <DFAGraph
            dfa={
              currentStep.type === 'MINIMIZATION_COMPLETE' || currentStep.type === 'PARTITION_COMPLETE'
                ? activeResult.minimizedDFA
                : activeResult.reachableDFA || activeResult.originalDFA
            }
            title={
              currentStep.type === 'MINIMIZATION_COMPLETE' || currentStep.type === 'PARTITION_COMPLETE'
                ? 'Final Minimized DFA Graph'
                : 'Active Automaton Graph'
            }
            activeState={currentStep.p || currentStep.state}
            highlightStates={
              currentStep.p && currentStep.q
                ? [currentStep.p, currentStep.q]
                : currentStep.splitGroup || []
            }
            unreachableStates={activeResult.unreachableStates || []}
            height={420}
          />
        </div>
      </div>
    </div>
  );
}
