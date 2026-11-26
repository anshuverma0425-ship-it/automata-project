/**
 * Export and Download Utilities for DFA Minimization Simulator
 */

export function exportDFAToJSON(dfa, filename = 'dfa-definition.json') {
  const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(dfa, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute('href', dataStr);
  downloadAnchor.setAttribute('download', filename);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

export function exportTransitionTableToCSV(dfa, filename = 'transition-table.csv') {
  const { states, alphabet, transitions, startState, finalStates } = dfa;
  const finalSet = new Set(finalStates);

  const headers = ['State', 'Is_Start', 'Is_Final', ...alphabet];
  const rows = [headers.join(',')];

  states.forEach((s) => {
    const isStart = s === startState ? 'YES' : 'NO';
    const isFinal = finalSet.has(s) ? 'YES' : 'NO';
    const row = [
      `"${s}"`,
      isStart,
      isFinal,
      ...alphabet.map((sym) => `"${transitions[s]?.[sym] ?? ''}"`),
    ];
    rows.push(row.join(','));
  });

  const csvContent = 'data:text/csv;charset=utf-8,' + encodeURIComponent(rows.join('\n'));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute('href', csvContent);
  downloadAnchor.setAttribute('download', filename);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

export function exportMinimizationSummaryText(result, filename = 'minimization-report.txt') {
  const { originalDFA, reachableDFA, unreachableStates, equivalenceClasses, minimizedDFA, finalTable } = result;

  const lines = [
    '=========================================================================',
    '         DFA MINIMIZATION SIMULATOR — MATHEMATICAL REPORT                ',
    '=========================================================================',
    `Date & Time: ${new Date().toLocaleString()}`,
    '',
    '1. ORIGINAL DFA SPECIFICATION',
    `   - States Q: { ${originalDFA.states.join(', ')} } (Count: ${originalDFA.states.length})`,
    `   - Alphabet \u03A3: { ${originalDFA.alphabet.join(', ')} }`,
    `   - Start State q0: ${originalDFA.startState}`,
    `   - Final States F: { ${originalDFA.finalStates.join(', ')} }`,
    '',
    '2. STAGE A: REACHABILITY ANALYSIS',
    `   - Reachable States: { ${reachableDFA.states.join(', ')} } (Count: ${reachableDFA.states.length})`,
    `   - Unreachable States Removed: ${unreachableStates.length > 0 ? `{ ${unreachableStates.join(', ')} }` : 'None (All states reachable)'}`,
    '',
    '3. STAGE B & C: DISTINGUISHABILITY ANALYSIS (TABLE-FILLING)',
    '   Unmarked state pairs (Equivalent pairs):',
  ];

  let equivalentPairCount = 0;
  if (finalTable) {
    for (const key in finalTable) {
      if (!finalTable[key].marked) {
        lines.push(`     * Pair {${finalTable[key].p}, ${finalTable[key].q}} is equivalent.`);
        equivalentPairCount++;
      }
    }
  }
  if (equivalentPairCount === 0) {
    lines.push('     * No equivalent pairs found; all remaining states are distinguishable.');
  }

  lines.push(
    '',
    '4. STAGE D: EQUIVALENCE CLASSES',
    ...equivalenceClasses.map((cls, idx) => `   - Class ${idx + 1}: { ${cls.join(', ')} }`),
    '',
    '5. STAGE E: MINIMIZED DFA SPECIFICATION',
    `   - States Q_min: { ${minimizedDFA.states.join(', ')} } (Count: ${minimizedDFA.states.length})`,
    `   - Start State: ${minimizedDFA.startState}`,
    `   - Final States F_min: { ${minimizedDFA.finalStates.join(', ')} }`,
    `   - State Reduction: ${originalDFA.states.length} -> ${minimizedDFA.states.length} (${minimizedDFA.reductionPercentage}% reduction)`,
    '',
    '6. MINIMIZED TRANSITION TABLE',
    `   State \t| ${minimizedDFA.alphabet.join('\t| ')}`,
    '   ------------------------------------------------------------',
    ...minimizedDFA.states.map((s) => {
      const isStart = s === minimizedDFA.startState ? '-> ' : '   ';
      const isFinal = minimizedDFA.finalStates.includes(s) ? '*' : ' ';
      const targets = minimizedDFA.alphabet.map((a) => minimizedDFA.transitions[s]?.[a] ?? '-');
      return `   ${isStart}${isFinal}${s.padEnd(8)}\t| ${targets.join('\t| ')}`;
    }),
    '',
    '=========================================================================',
    'Verification note: The language accepted by the minimized DFA is identical',
    'to the language of the original DFA: L(M_min) = L(M_orig).',
    '========================================================================='
  );

  const textContent = 'data:text/plain;charset=utf-8,' + encodeURIComponent(lines.join('\n'));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute('href', textContent);
  downloadAnchor.setAttribute('download', filename);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}
