import React, { useState, useEffect } from 'react';
import { validateDFA } from '../algorithms/validateDFA.js';
import { SAMPLE_DFAS } from '../data/sampleDFAs.js';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Plus,
  Trash2,
  Code2,
  FormInput,
  RotateCcw,
  Sparkles,
  Download,
  Save,
  ArrowRight,
} from 'lucide-react';
import { exportDFAToJSON } from '../utils/exportUtils.js';

export default function DFAEditor({
  currentDFA,
  onSaveDFA,
  onNavigateToMinimization,
  onSaveToLibrary,
}) {
  const [editorMode, setEditorMode] = useState('form'); // 'form' | 'json'

  // Form State
  const [states, setStates] = useState(currentDFA.states || []);
  const [alphabet, setAlphabet] = useState(currentDFA.alphabet || []);
  const [startState, setStartState] = useState(currentDFA.startState || '');
  const [finalStates, setFinalStates] = useState(currentDFA.finalStates || []);
  const [transitions, setTransitions] = useState(currentDFA.transitions || {});

  // New item inputs
  const [newStateName, setNewStateName] = useState('');
  const [newSymbol, setNewSymbol] = useState('');

  // JSON input state
  const [jsonInput, setJsonInput] = useState('');
  const [jsonError, setJsonError] = useState(null);

  // Sync from props
  useEffect(() => {
    if (currentDFA) {
      setStates(currentDFA.states || []);
      setAlphabet(currentDFA.alphabet || []);
      setStartState(currentDFA.startState || '');
      setFinalStates(currentDFA.finalStates || []);
      setTransitions(currentDFA.transitions || {});
      setJsonInput(JSON.stringify(currentDFA, null, 2));
    }
  }, [currentDFA]);

  // Construct current working DFA object
  const workingDFA = {
    states,
    alphabet,
    startState,
    finalStates,
    transitions,
  };

  const validation = validateDFA(workingDFA);

  // Form Handlers
  const handleAddState = (e) => {
    e.preventDefault();
    const name = newStateName.trim();
    if (!name) return;
    if (states.includes(name)) {
      alert(`State "${name}" already exists.`);
      return;
    }
    const updatedStates = [...states, name];
    setStates(updatedStates);

    // If first state added, make it start state
    if (updatedStates.length === 1) {
      setStartState(name);
    }

    // Initialize transitions for new state
    const newTrans = { ...transitions, [name]: {} };
    alphabet.forEach((sym) => {
      newTrans[name][sym] = name; // default self-loop
    });
    setTransitions(newTrans);
    setNewStateName('');
  };

  const handleRemoveState = (stateToRemove) => {
    if (states.length <= 1) {
      alert('DFA must contain at least one state.');
      return;
    }
    const updatedStates = states.filter((s) => s !== stateToRemove);
    setStates(updatedStates);

    // Update start state if needed
    if (startState === stateToRemove) {
      setStartState(updatedStates[0] || '');
    }

    // Update final states
    setFinalStates(finalStates.filter((f) => f !== stateToRemove));

    // Remove from transitions and replace references
    const fallback = updatedStates[0] || '';
    const newTrans = {};
    updatedStates.forEach((s) => {
      newTrans[s] = {};
      alphabet.forEach((sym) => {
        const dest = transitions[s]?.[sym];
        newTrans[s][sym] = dest === stateToRemove ? fallback : dest;
      });
    });
    setTransitions(newTrans);
  };

  const handleAddSymbol = (e) => {
    e.preventDefault();
    const sym = newSymbol.trim();
    if (!sym) return;
    if (alphabet.includes(sym)) {
      alert(`Symbol "${sym}" is already in alphabet.`);
      return;
    }
    const updatedAlphabet = [...alphabet, sym];
    setAlphabet(updatedAlphabet);

    // Update transitions to include new symbol
    const newTrans = { ...transitions };
    states.forEach((s) => {
      if (!newTrans[s]) newTrans[s] = {};
      newTrans[s][sym] = states[0] || s;
    });
    setTransitions(newTrans);
    setNewSymbol('');
  };

  const handleRemoveSymbol = (symbolToRemove) => {
    if (alphabet.length <= 1) {
      alert('DFA must have at least one alphabet symbol.');
      return;
    }
    const updatedAlphabet = alphabet.filter((a) => a !== symbolToRemove);
    setAlphabet(updatedAlphabet);

    const newTrans = {};
    states.forEach((s) => {
      newTrans[s] = {};
      updatedAlphabet.forEach((sym) => {
        newTrans[s][sym] = transitions[s]?.[sym] || states[0];
      });
    });
    setTransitions(newTrans);
  };

  const handleToggleFinal = (state) => {
    if (finalStates.includes(state)) {
      setFinalStates(finalStates.filter((f) => f !== state));
    } else {
      setFinalStates([...finalStates, state]);
    }
  };

  const handleTransitionChange = (fromState, symbol, toState) => {
    setTransitions((prev) => ({
      ...prev,
      [fromState]: {
        ...(prev[fromState] || {}),
        [symbol]: toState,
      },
    }));
  };

  // JSON Mode Handlers
  const handleJsonChange = (e) => {
    const val = e.target.value;
    setJsonInput(val);
    try {
      const parsed = JSON.parse(val);
      setJsonError(null);
      const valRes = validateDFA(parsed);
      if (valRes.isValid) {
        setStates(parsed.states);
        setAlphabet(parsed.alphabet);
        setStartState(parsed.startState);
        setFinalStates(parsed.finalStates);
        setTransitions(parsed.transitions);
      }
    } catch (err) {
      setJsonError(err.message);
    }
  };

  const handleApply = () => {
    if (!validation.isValid) {
      alert('Please fix DFA validation errors before proceeding.');
      return;
    }
    onSaveDFA(workingDFA);
    if (onNavigateToMinimization) {
      onNavigateToMinimization();
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <span>DFA Definition Editor</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full font-mono font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              M = (Q, &Sigma;, &delta;, q0, F)
            </span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Build your Deterministic Finite Automaton using the visual form or direct JSON input.
          </p>
        </div>

        {/* Mode Switch & Actions */}
        <div className="flex items-center gap-2">
          <div className="bg-slate-100 dark:bg-slate-800 p-1 rounded-xl flex items-center">
            <button
              onClick={() => {
                setJsonInput(JSON.stringify(workingDFA, null, 2));
                setEditorMode('form');
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition ${
                editorMode === 'form'
                  ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <FormInput className="w-3.5 h-3.5" />
              <span>Form Editor</span>
            </button>
            <button
              onClick={() => {
                setJsonInput(JSON.stringify(workingDFA, null, 2));
                setEditorMode('json');
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition ${
                editorMode === 'json'
                  ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>JSON Input</span>
            </button>
          </div>

          <button
            onClick={() => exportDFAToJSON(workingDFA)}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
            title="Download DFA JSON"
          >
            <Download className="w-4 h-4" />
          </button>

          <button
            onClick={() => onSaveToLibrary && onSaveToLibrary(workingDFA)}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
            title="Save to Saved Examples"
          >
            <Save className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Validation Banner */}
      <div
        className={`p-4 rounded-xl border flex items-start gap-3 transition-colors ${
          validation.isValid
            ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-200'
            : 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800/60 text-rose-800 dark:text-rose-200'
        }`}
      >
        {validation.isValid ? (
          <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
        ) : (
          <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 flex-shrink-0 mt-0.5" />
        )}
        <div className="flex-1 text-xs">
          <div className="font-semibold text-sm">
            {validation.isValid
              ? 'DFA Definition is Complete & Valid'
              : 'DFA Validation Errors Found'}
          </div>
          {validation.errors.length > 0 && (
            <ul className="mt-1 list-disc list-inside space-y-0.5 text-rose-700 dark:text-rose-300 font-mono">
              {validation.errors.map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
          )}
          {validation.warnings.length > 0 && (
            <div className="mt-1 text-amber-700 dark:text-amber-300 flex items-center gap-1 font-sans">
              <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
              <span>{validation.warnings.join('; ')}</span>
            </div>
          )}
        </div>

        {validation.isValid && (
          <button
            onClick={handleApply}
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-sm transition"
          >
            <span>Proceed to Minimization</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Main Editor Section */}
      {editorMode === 'form' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Column 1: States, Alphabet, Start & Final */}
          <div className="space-y-6">
            {/* States Panel */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  States Q ({states.length})
                </label>
              </div>

              {/* State Pills */}
              <div className="flex flex-wrap gap-2">
                {states.map((s) => (
                  <span
                    key={s}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-mono font-medium bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700"
                  >
                    <span>{s}</span>
                    <button
                      onClick={() => handleRemoveState(s)}
                      className="text-slate-400 hover:text-rose-500 transition ml-0.5"
                      title={`Remove state ${s}`}
                    >
                      &times;
                    </button>
                  </span>
                ))}
              </div>

              {/* Add State Form */}
              <form onSubmit={handleAddState} className="flex gap-2">
                <input
                  type="text"
                  placeholder="New state (e.g. q3)"
                  value={newStateName}
                  onChange={(e) => setNewStateName(e.target.value)}
                  className="flex-1 px-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-medium flex items-center gap-1 transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
              </form>
            </div>

            {/* Alphabet Panel */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Alphabet &Sigma; ({alphabet.length})
              </label>

              <div className="flex flex-wrap gap-2">
                {alphabet.map((sym) => (
                  <span
                    key={sym}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800"
                  >
                    <span>'{sym}'</span>
                    <button
                      onClick={() => handleRemoveSymbol(sym)}
                      className="text-blue-400 hover:text-rose-500 transition ml-0.5"
                      title={`Remove symbol ${sym}`}
                    >
                      &times;
                    </button>
                  </span>
                ))}
              </div>

              <form onSubmit={handleAddSymbol} className="flex gap-2">
                <input
                  type="text"
                  maxLength={4}
                  placeholder="Symbol (e.g. 0)"
                  value={newSymbol}
                  onChange={(e) => setNewSymbol(e.target.value)}
                  className="flex-1 px-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-medium flex items-center gap-1 transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
              </form>
            </div>

            {/* Start & Final States Configuration */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-2">
                  Initial Start State (q0)
                </label>
                <select
                  value={startState}
                  onChange={(e) => setStartState(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {states.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-2">
                  Accepting / Final States F ({finalStates.length})
                </label>
                <div className="flex flex-wrap gap-2">
                  {states.map((s) => {
                    const isFinal = finalStates.includes(s);
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => handleToggleFinal(s)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-mono font-semibold border transition ${
                          isFinal
                            ? 'bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-200 border-amber-300 dark:border-amber-700 shadow-sm'
                            : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {isFinal ? `* ${s} (Final)` : s}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Column 2 & 3: Interactive Transition Matrix Editor */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    Transition Function &delta;(q, a)
                  </h3>
                  <p className="text-xs text-slate-500">
                    Specify the deterministic target state for every state and alphabet symbol.
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono">
                      <th className="py-2.5 px-4 font-bold">State (q)</th>
                      {alphabet.map((sym) => (
                        <th key={sym} className="py-2.5 px-4 font-bold text-center">
                          Input '{sym}'
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
                    {states.map((from) => {
                      const isStart = from === startState;
                      const isFinal = finalStates.includes(from);
                      return (
                        <tr key={from} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                          <td className="py-2.5 px-4 font-semibold text-slate-800 dark:text-slate-200">
                            <span className="flex items-center gap-1.5">
                              {isStart && <span className="text-emerald-500 font-bold">&rarr;</span>}
                              {isFinal && <span className="text-amber-500 font-bold">*</span>}
                              <span>{from}</span>
                            </span>
                          </td>
                          {alphabet.map((sym) => {
                            const currentTarget = transitions[from]?.[sym] || '';
                            return (
                              <td key={sym} className="py-2 px-3 text-center">
                                <select
                                  value={currentTarget}
                                  onChange={(e) =>
                                    handleTransitionChange(from, sym, e.target.value)
                                  }
                                  className="w-full px-2.5 py-1.5 text-xs font-mono font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                  {states.map((s) => (
                                    <option key={s} value={s}>
                                      &rarr; {s}
                                    </option>
                                  ))}
                                </select>
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Quick Load Example Presets */}
            <div className="bg-slate-50 dark:bg-slate-900/60 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>Load Sample DFA Presets</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {SAMPLE_DFAS.slice(0, 6).map((sample) => (
                  <button
                    key={sample.id}
                    onClick={() => onSaveDFA(sample.dfa)}
                    className="p-2.5 text-left rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500 transition group"
                  >
                    <div className="text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                      {sample.name}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                      {sample.description}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* JSON Mode */
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                DFA JSON Specification
              </h3>
              <p className="text-xs text-slate-500">
                Paste or edit the full DFA JSON object. Changes sync automatically if valid.
              </p>
            </div>
            <button
              onClick={() => {
                try {
                  const obj = JSON.parse(jsonInput);
                  setJsonInput(JSON.stringify(obj, null, 2));
                } catch (e) {}
              }}
              className="px-3 py-1 text-xs font-medium rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200"
            >
              Format JSON
            </button>
          </div>

          <textarea
            rows={18}
            value={jsonInput}
            onChange={handleJsonChange}
            className="w-full p-4 font-mono text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-950 text-emerald-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            spellCheck={false}
          />

          {jsonError && (
            <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs font-mono">
              Syntax Error: {jsonError}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
