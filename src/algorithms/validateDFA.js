/**
 * Validates a DFA specification.
 * M = (Q, Sigma, delta, q0, F)
 * 
 * @param {Object} dfa 
 * @returns {{ isValid: boolean, errors: string[], warnings: string[] }}
 */
export function validateDFA(dfa) {
  const errors = [];
  const warnings = [];

  if (!dfa || typeof dfa !== 'object') {
    return { isValid: false, errors: ['DFA specification must be an object.'], warnings: [] };
  }

  const { states, alphabet, transitions, startState, finalStates } = dfa;

  // 1. Validate states
  if (!Array.isArray(states) || states.length === 0) {
    errors.push('State set Q must be a non-empty array of state names.');
  } else {
    const stateSet = new Set();
    states.forEach((s, idx) => {
      if (typeof s !== 'string' || s.trim() === '') {
        errors.push(`State at index ${idx} is empty or not a string.`);
      } else if (stateSet.has(s)) {
        errors.push(`Duplicate state name found: "${s}". State names must be unique.`);
      } else {
        stateSet.add(s);
      }
    });
  }

  // 2. Validate alphabet
  if (!Array.isArray(alphabet) || alphabet.length === 0) {
    errors.push('Alphabet \u03A3 must be a non-empty array of symbols.');
  } else {
    const alphaSet = new Set();
    alphabet.forEach((a, idx) => {
      if (typeof a !== 'string' || a === '') {
        errors.push(`Alphabet symbol at index ${idx} is empty or not a string.`);
      } else if (alphaSet.has(a)) {
        errors.push(`Duplicate alphabet symbol found: "${a}". Symbols must be unique.`);
      } else {
        alphaSet.add(a);
      }
    });
  }

  const validStates = Array.isArray(states) ? new Set(states.filter(s => typeof s === 'string' && s.trim() !== '')) : new Set();
  const validAlphabet = Array.isArray(alphabet) ? new Set(alphabet.filter(a => typeof a === 'string' && a !== '')) : new Set();

  // 3. Validate start state
  if (typeof startState !== 'string' || !validStates.has(startState)) {
    errors.push(`Initial start state "${startState}" is not defined in the state set Q.`);
  }

  // 4. Validate final states
  if (!Array.isArray(finalStates)) {
    errors.push('Final states F must be an array.');
  } else {
    const finalSet = new Set();
    finalStates.forEach((f) => {
      if (!validStates.has(f)) {
        errors.push(`Accepting state "${f}" is not in the state set Q.`);
      } else if (finalSet.has(f)) {
        warnings.push(`Duplicate state "${f}" in accepting states list.`);
      } else {
        finalSet.add(f);
      }
    });
    if (finalSet.size === 0) {
      warnings.push('The set of accepting states F is empty. The DFA will reject all strings.');
    }
  }

  // 5. Validate transitions (complete and deterministic)
  if (!transitions || typeof transitions !== 'object') {
    errors.push('Transitions \u03B4 must be an object mapping state names to symbol transitions.');
  } else {
    validStates.forEach((state) => {
      const stateTransitions = transitions[state];
      if (!stateTransitions || typeof stateTransitions !== 'object') {
        errors.push(`State "${state}" has no transitions defined.`);
        return;
      }

      validAlphabet.forEach((symbol) => {
        const dest = stateTransitions[symbol];
        if (dest === undefined || dest === null || dest === '') {
          errors.push(`Missing transition: \u03B4("${state}", "${symbol}") is not defined.`);
        } else if (!validStates.has(dest)) {
          errors.push(`Invalid transition destination: \u03B4("${state}", "${symbol}") -> "${dest}" which is not in state set Q.`);
        }
      });
    });
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}
