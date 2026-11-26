import React, { useState } from 'react';
import { getPairKey } from '../algorithms/tableFilling.js';
import { HelpCircle, Check, X } from 'lucide-react';

/**
 * Interactive Triangular Distinguishability Table (Myhill-Nerode Table-Filling)
 * 
 * Shows pairs (p, q) for p < q in a lower triangular matrix.
 * X / \u2717 indicates marked distinguishable.
 * Blank indicates equivalent (unmarked).
 * Hovering or clicking reveals why a pair was marked and by what symbol / iteration.
 */
export default function DistinguishabilityTable({
  states = [],
  tableState = {},
  activePair = null,
  destPair = null,
  className = '',
}) {
  const [selectedCell, setSelectedCell] = useState(null);

  if (!states || states.length <= 1) {
    return (
      <div className="p-6 text-center text-xs text-slate-400 border border-dashed rounded-xl">
        Table filling requires at least 2 reachable states.
      </div>
    );
  }

  // Row states: s_1 to s_{n-1}
  const rowStates = states.slice(1);
  // Column states: s_0 to s_{n-2}
  const colStates = states.slice(0, states.length - 1);

  return (
    <div className={`flex flex-col rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden ${className}`}>
      {/* Header */}
      <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
        <span className="font-semibold text-slate-800 dark:text-slate-100">
          Distinguishability Table (Triangular Matrix)
        </span>
        <span className="text-[11px] text-slate-500">
          Click cell for mathematical justification
        </span>
      </div>

      {/* Triangular Grid */}
      <div className="overflow-x-auto p-4">
        <table className="border-collapse font-mono text-xs mx-auto">
          <thead>
            <tr>
              <th className="p-2 border border-transparent"></th>
              {colStates.map((col) => (
                <th
                  key={col}
                  className="p-2 w-12 h-10 text-center font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-t"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rowStates.map((row) => (
              <tr key={row}>
                {/* Row Header */}
                <th className="p-2 w-12 h-10 text-center font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-l">
                  {row}
                </th>

                {/* Cells */}
                {colStates.map((col) => {
                  const rowIdx = states.indexOf(row);
                  const colIdx = states.indexOf(col);

                  // Triangular table condition: row must be strictly greater than col index
                  if (colIdx >= rowIdx) {
                    return (
                      <td
                        key={col}
                        className="p-2 w-12 h-10 bg-slate-50/40 dark:bg-slate-950/20 border border-dashed border-slate-200/50 dark:border-slate-800/50"
                      />
                    );
                  }

                  const key = getPairKey(col, row, states);
                  const entry = tableState[key];
                  const isMarked = entry && entry.marked;
                  const isActive = activePair === key;
                  const isDest = destPair === key;

                  return (
                    <td
                      key={col}
                      onClick={() => setSelectedCell(entry || { key, p: col, q: row, marked: false })}
                      className={`p-1 w-12 h-10 text-center cursor-pointer border transition-all select-none relative ${
                        isActive
                          ? 'bg-blue-500 text-white font-bold ring-2 ring-blue-600 scale-105 z-10'
                          : isDest
                          ? 'bg-amber-400 text-slate-900 font-bold ring-2 ring-amber-500 scale-105 z-10'
                          : isMarked
                          ? 'bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 border-slate-200 dark:border-slate-700 hover:bg-rose-100'
                          : 'bg-emerald-50/60 dark:bg-emerald-950/20 text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-emerald-100/50'
                      }`}
                      title={entry?.reason || `Pair {${col}, ${row}} is currently unmarked.`}
                    >
                      <div className="flex flex-col items-center justify-center h-full">
                        {isMarked ? (
                          <>
                            <span className="font-bold text-sm leading-none">X</span>
                            {entry.symbol && (
                              <span className="text-[9px] opacity-75 mt-0.5 font-sans">
                                [{entry.symbol}]
                              </span>
                            )}
                          </>
                        ) : (
                          <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium font-sans">
                            \u2261
                          </span>
                        )}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Selected Cell Inspector Banner */}
      <div className="px-4 py-3 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300">
        {selectedCell ? (
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-bold font-mono text-slate-900 dark:text-white">
                Pair {'{'}{selectedCell.p}, {selectedCell.q}{'}'}:
              </span>
              {selectedCell.marked ? (
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-rose-100 dark:bg-rose-900/50 text-rose-700 dark:text-rose-300">
                  Distinguishable (X)
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300">
                  Equivalent (\u2261)
                </span>
              )}
              {selectedCell.round !== undefined && selectedCell.round !== null && (
                <span className="text-[10px] text-slate-500">
                  (Marked in {selectedCell.round === 0 ? 'Base Initialization' : `Round ${selectedCell.round}`})
                </span>
              )}
            </div>
            <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed">
              {selectedCell.reason || 'This state pair has not been distinguished by any alphabet string. Therefore, both states are equivalent and will be merged.'}
            </p>
            {selectedCell.distString && (
              <p className="mt-1 text-[11px] font-mono text-blue-600 dark:text-blue-400">
                Distinguishing string witness: <span className="font-bold">"{selectedCell.distString}"</span>
              </p>
            )}
          </div>
        ) : (
          <div className="text-slate-500 text-[11px] italic flex items-center gap-1.5">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Click any table cell above to inspect the step and reason why it was distinguished or merged.</span>
          </div>
        )}
      </div>
    </div>
  );
}
