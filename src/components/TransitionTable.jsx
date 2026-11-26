import React from 'react';

/**
 * Standard Transition Table Component
 * Displays State, Start state indicator (->), Final state indicator (*), and transitions on each symbol.
 */
export default function TransitionTable({
  dfa,
  title = 'Transition Table \u03B4',
  activeState = null,
  activeSymbol = null,
  highlightState = null,
  className = '',
}) {
  if (!dfa || !dfa.states || dfa.states.length === 0) {
    return (
      <div className="p-4 text-center text-sm text-slate-400 border border-dashed rounded-lg">
        No DFA transitions to display.
      </div>
    );
  }

  const { states, alphabet, transitions, startState, finalStates } = dfa;
  const finalSet = new Set(finalStates || []);

  return (
    <div className={`overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm ${className}`}>
      {title && (
        <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 font-semibold text-xs text-slate-700 dark:text-slate-200">
          {title}
        </div>
      )}

      <table className="w-full text-left text-xs border-collapse">
        <thead>
          <tr className="bg-slate-100/70 dark:bg-slate-800/40 text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 font-mono">
            <th className="py-2.5 px-3 w-16 text-center">Type</th>
            <th className="py-2.5 px-4 font-semibold text-slate-800 dark:text-slate-200">State (q)</th>
            {alphabet.map((sym) => (
              <th
                key={sym}
                className={`py-2.5 px-4 text-center font-bold ${
                  sym === activeSymbol ? 'bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-300' : ''
                }`}
              >
                \u03B4(q, '{sym}')
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-mono">
          {states.map((state) => {
            const isStart = state === startState;
            const isFinal = finalSet.has(state);
            const isCurrent = state === activeState || state === highlightState;

            return (
              <tr
                key={state}
                className={`transition-colors ${
                  isCurrent
                    ? 'bg-blue-50 dark:bg-blue-950/40 font-semibold'
                    : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/30'
                }`}
              >
                {/* Indicators: -> for start, * for final */}
                <td className="py-2 px-3 text-center text-xs">
                  <div className="flex items-center justify-center gap-1">
                    {isStart && (
                      <span className="text-emerald-600 dark:text-emerald-400 font-bold" title="Start State">
                        \u2192
                      </span>
                    )}
                    {isFinal && (
                      <span className="text-amber-500 font-bold text-sm" title="Accepting / Final State">
                        *
                      </span>
                    )}
                  </div>
                </td>

                <td className="py-2 px-4 font-medium text-slate-800 dark:text-slate-200">
                  {state}
                </td>

                {alphabet.map((sym) => {
                  const target = transitions[state] ? transitions[state][sym] : '-';
                  const isCellActive = isCurrent && sym === activeSymbol;

                  return (
                    <td
                      key={sym}
                      className={`py-2 px-4 text-center transition-colors ${
                        isCellActive
                          ? 'bg-blue-200/60 dark:bg-blue-900/60 text-blue-800 dark:text-blue-200 font-bold'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {target || '\u2014'}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>

      <div className="px-4 py-2 bg-slate-50 dark:bg-slate-900/60 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 flex items-center gap-4">
        <span className="flex items-center gap-1">
          <span className="text-emerald-600 font-bold">\u2192</span> Initial Start State
        </span>
        <span className="flex items-center gap-1">
          <span className="text-amber-500 font-bold text-sm">*</span> Accepting / Final State
        </span>
      </div>
    </div>
  );
}
