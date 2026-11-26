/**
 * Simulates a DFA step-by-step on an input string.
 * Supports the empty string epsilon (\u03B5).
 * 
 * @param {Object} dfa - Valid DFA object { states, alphabet, transitions, startState, finalStates }
 * @param {string} inputString - Input string or '' for \u03B5
 * @returns {{
 *   isValidString: boolean,
 *   accepted: boolean,
 *   path: Array<{ step: number, symbol: string | null, fromState: string, toState: string, isAccepting: boolean }>,
 *   finalState: string,
 *   error?: string
 * }}
 */
export function simulateDFA(dfa, inputString) {
  if (!dfa || !dfa.startState || !dfa.transitions) {
    return {
      isValidString: false,
      accepted: false,
      path: [],
      finalState: null,
      error: 'Invalid DFA provided for simulation.',
    };
  }

  const alphaSet = new Set(dfa.alphabet);
  const finalSet = new Set(dfa.finalStates);

  // Normalize string (empty string is epsilon)
  const str = inputString === null || inputString === undefined ? '' : String(inputString);

  // Validate characters against alphabet
  for (let i = 0; i < str.length; i++) {
    const char = str[i];
    if (!alphaSet.has(char)) {
      return {
        isValidString: false,
        accepted: false,
        path: [],
        finalState: null,
        error: `Input string contains symbol "${char}" at index ${i}, which is not in alphabet \u03A3 = {${dfa.alphabet.join(', ')}}.`,
      };
    }
  }

  let currentState = dfa.startState;
  const path = [
    {
      step: 0,
      symbol: null,
      fromState: null,
      toState: currentState,
      isAccepting: finalSet.has(currentState),
    },
  ];

  for (let i = 0; i < str.length; i++) {
    const symbol = str[i];
    const nextState = dfa.transitions[currentState] ? dfa.transitions[currentState][symbol] : undefined;

    if (nextState === undefined) {
      return {
        isValidString: false,
        accepted: false,
        path,
        finalState: currentState,
        error: `Missing transition from state "${currentState}" on symbol "${symbol}".`,
      };
    }

    path.push({
      step: i + 1,
      symbol,
      fromState: currentState,
      toState: nextState,
      isAccepting: finalSet.has(nextState),
    });

    currentState = nextState;
  }

  const accepted = finalSet.has(currentState);

  return {
    isValidString: true,
    accepted,
    path,
    finalState: currentState,
  };
}
