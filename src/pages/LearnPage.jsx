import React, { useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  AlertTriangle,
  Lightbulb,
  CheckCircle,
  Layers,
  Clock,
  Cpu,
} from 'lucide-react';

export default function LearnPage() {
  const [openFaq, setOpenFaq] = useState(null);

  const toggleFaq = (idx) => {
    setOpenFaq(openFaq === idx ? null : idx);
  };

  const VIVA_QUESTIONS = [
    {
      q: '1. What is a Deterministic Finite Automaton (DFA)?',
      a: 'A DFA is a 5-tuple M = (Q, \u03A3, \u03B4, q0, F), where Q is a finite set of states, \u03A3 is a finite alphabet, \u03B4: Q \u00D7 \u03A3 \u2192 Q is a total transition function, q0 \u2208 Q is the initial start state, and F \u2286 Q is the set of accepting/final states.',
    },
    {
      q: '2. What is the fundamental objective of DFA Minimization?',
      a: 'The objective is to find an equivalent DFA with the minimum possible number of states that recognizes the exact same formal language L(M). By the Myhill-Nerode theorem, this minimal DFA is unique up to state renaming (isomorphism).',
    },
    {
      q: '3. Why must unreachable states be eliminated before equivalence checking?',
      a: 'An unreachable state can never be entered from the start state q0 on any input string w \u2208 \u03A3*. Even if an unreachable state is accepting or non-accepting, it plays no role in the accepted language. Retaining them can artificially split or distort equivalence classes.',
    },
    {
      q: '4. What does it mean for two states p and q to be distinguishable?',
      a: 'Two states p and q are distinguishable if there exists at least one string w \u2208 \u03A3* such that \u03B4*(p, w) \u2208 F while \u03B4*(q, w) \u2209 F (or vice-versa). Such a string w is called a distinguishing string or witness.',
    },
    {
      q: '5. Why are accepting states and non-accepting states initially distinguishable?',
      a: 'Because the empty string \u03B5 (length 0) distinguishes them immediately: \u03B4*(p, \u03B5) = p \u2208 F, but \u03B4*(q, \u03B5) = q \u2209 F. Their acceptance status differs without consuming any input symbols.',
    },
    {
      q: '6. How does the Table-Filling (Myhill-Nerode) algorithm work?',
      a: 'It initializes a triangular matrix for all state pairs {p, q}. In Stage 1, it marks pairs where one state is in F and the other is not. In Stage 2, it repeatedly loops over unmarked pairs {p, q}: for each symbol a \u2208 \u03A3, if destination pair {\u03B4(p, a), \u03B4(q, a)} is already marked, then {p, q} is marked distinguishable. This repeats until a round completes with zero new marks.',
    },
    {
      q: '7. How are equivalent states merged into the minimized DFA?',
      a: 'Any pair {p, q} that remains unmarked when the table-filling algorithm reaches its fixed point is equivalent (p \u2261 q). We compute equivalence classes using transitive closure. Each class forms a single state in the minimized DFA. The new start state is the class containing q0, and any class containing an original final state becomes an accepting state.',
    },
    {
      q: '8. What is the difference between Table-Filling and Partition Refinement?',
      a: 'Table-Filling works bottom-up by identifying distinguishable pairs of states. Partition Refinement works top-down: it starts with a coarse partition P0 = [F, Q \\ F] and iteratively splits blocks whose states transition into different blocks on any alphabet symbol. Both produce isomorphic minimal DFAs.',
    },
    {
      q: '9. What is the time complexity of the Table-Filling algorithm?',
      a: 'For |Q| states and alphabet size |\u03A3|, there are O(|Q|\u00B2) pairs. Each iteration examines up to |Q|\u00B2 pairs across |\u03A3| symbols. In the worst case, at most O(|Q|\u00B2) rounds occur, leading to a naive time complexity of O(|\u03A3| \u00B7 |Q|\u00B2) with worklist/queue optimization, and space complexity of O(|Q|\u00B2) for the triangular table.',
    },
    {
      q: '10. What is the time complexity of Hopcroft\'s Partition Refinement algorithm?',
      a: 'Hopcroft\'s algorithm achieves O(|\u03A3| \u00B7 |Q| log |Q|) time complexity by always splitting on the smaller half of a divided block ("smaller of the two halves" heuristic), which is asymptotically faster than table-filling.',
    },
    {
      q: '11. How do you formally prove that the minimized DFA is equivalent to the original?',
      a: 'Equivalence is formally proven via the Product Automaton M1 \u00D7 M2. We compute reachable state pairs (p, q) starting from (q0_orig, q0_min). If for every reachable pair, p \u2208 F_orig \u27FA q \u2208 F_min, both DFAs accept identical languages with zero counterexamples.',
    },
    {
      q: '12. Can minimization change the language accepted by a DFA?',
      a: 'No, absolutely not. Minimization is an equivalence-preserving transformation: L(M_min) = L(M_orig). It only removes redundancy and unreachability while preserving language semantics.',
    },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-10 pb-16">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 text-xs font-semibold">
          <BookOpen className="w-3.5 h-3.5" />
          <span>Automata Theory Reference Guide</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
          DFA Minimization: Theory, Algorithms & Viva Prep
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          A comprehensive academic guide covering the Myhill-Nerode theorem, table-filling mechanics, partition refinement, and common exam pitfalls.
        </p>
      </div>

      {/* Section 1: The Core Problem */}
      <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Cpu className="w-5 h-5 text-blue-600" />
          <span>1. The DFA Minimization Problem</span>
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          In automata theory, multiple different Deterministic Finite Automata can recognize the exact same regular language. However, redundant states increase hardware silicon area, memory footprint in regular expression engines, and state-machine verification complexity.
        </p>
        <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 text-xs text-blue-900 dark:text-blue-200 space-y-2">
          <div className="font-bold text-sm">Myhill-Nerode Theorem (Core Principle):</div>
          <p className="leading-relaxed">
            A language L is regular if and only if the number of equivalence classes of its indistinguishability relation R_L is finite. Furthermore, the number of states in the minimal DFA for L is exactly equal to the number of equivalence classes of R_L. This minimal DFA is <strong>unique up to isomorphism</strong>.
          </p>
        </div>
      </div>

      {/* Section 2: Two Stages of Minimization */}
      <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Layers className="w-5 h-5 text-indigo-600" />
          <span>2. The 5 Mathematical Stages of Minimization</span>
        </h2>

        <div className="space-y-4 text-xs">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            <span className="font-bold text-slate-900 dark:text-white text-sm">
              Stage A: Reachability Analysis & Dead State Pruning
            </span>
            <p className="text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
              Begin BFS or DFS from initial start state q0. Any state q &isin; Q that cannot be reached by traversing any sequence of transitions is unreachable. All unreachable states (including unreachable final states) are permanently pruned before equivalence analysis.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            <span className="font-bold text-slate-900 dark:text-white text-sm">
              Stage B: Base Case Distinguishability
            </span>
            <p className="text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
              Construct a lower-triangular table containing all unordered pairs {'{p, q}'} of reachable states. If p &isin; F and q &notin; F (or vice-versa), mark {'{p, q}'} with distinguishing witness string &epsilon; (empty string of length 0).
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            <span className="font-bold text-slate-900 dark:text-white text-sm">
              Stage C: Inductive Propagation (Table-Filling)
            </span>
            <p className="text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
              For every unmarked pair {'{p, q}'} and symbol a &isin; &Sigma;, compute destinations p' = &delta;(p, a) and q' = &delta;(q, a). If pair {'{p\', q\'}'} is already marked distinguishable, then {'{p, q}'} is distinguishable on symbol a. Repeat until no new marks are made.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            <span className="font-bold text-slate-900 dark:text-white text-sm">
              Stage D: Partition into Equivalence Classes
            </span>
            <p className="text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
              Any pair {'{p, q}'} that remains unmarked when the fixed point is reached satisfies p &equiv; q. Group them into equivalence classes using disjoint-set union.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            <span className="font-bold text-slate-900 dark:text-white text-sm">
              Stage E: Construct the Canonical Minimized DFA
            </span>
            <p className="text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
              Each equivalence class [p] forms a single state. The start state is [q0]. Any class containing an original accepting state is an accepting state. Transitions: &delta;_min([p], a) = [&delta;(p, a)].
            </p>
          </div>
        </div>
      </div>

      {/* Section 3: Complexity Analysis */}
      <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Clock className="w-5 h-5 text-amber-500" />
          <span>3. Algorithm Complexity Comparison</span>
        </h2>

        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono">
                <th className="py-2.5 px-4 font-bold">Algorithm</th>
                <th className="py-2.5 px-4 font-bold">Approach</th>
                <th className="py-2.5 px-4 font-bold">Time Complexity</th>
                <th className="py-2.5 px-4 font-bold">Space Complexity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-sans">
              <tr>
                <td className="py-3 px-4 font-semibold text-slate-800 dark:text-slate-200">
                  Table-Filling (Myhill-Nerode)
                </td>
                <td className="py-3 px-4 text-slate-600 dark:text-slate-400">
                  Bottom-up distinguishable pair marking
                </td>
                <td className="py-3 px-4 font-mono font-bold text-blue-600 dark:text-blue-400">
                  O(|&Sigma;| &middot; |Q|&sup2;)
                </td>
                <td className="py-3 px-4 font-mono text-slate-600 dark:text-slate-300">
                  O(|Q|&sup2;)
                </td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold text-slate-800 dark:text-slate-200">
                  Moore's Partition Refinement
                </td>
                <td className="py-3 px-4 text-slate-600 dark:text-slate-400">
                  Top-down group splitting
                </td>
                <td className="py-3 px-4 font-mono font-bold text-indigo-600 dark:text-indigo-400">
                  O(|&Sigma;| &middot; |Q|&sup2;)
                </td>
                <td className="py-3 px-4 font-mono text-slate-600 dark:text-slate-300">
                  O(|Q|)
                </td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold text-slate-800 dark:text-slate-200">
                  Hopcroft's Algorithm
                </td>
                <td className="py-3 px-4 text-slate-600 dark:text-slate-400">
                  Split on smaller half with worklist
                </td>
                <td className="py-3 px-4 font-mono font-bold text-emerald-600 dark:text-emerald-400">
                  O(|&Sigma;| &middot; |Q| log |Q|)
                </td>
                <td className="py-3 px-4 font-mono text-slate-600 dark:text-slate-300">
                  O(|&Sigma;| &middot; |Q|)
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Section 4: Common Student Mistakes */}
      <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-rose-500" />
          <span>4. Common Student & Exam Pitfalls</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-rose-900 dark:text-rose-200 space-y-1">
            <span className="font-bold text-sm block">1. Forgetting to Remove Unreachable States</span>
            <p className="leading-relaxed text-[11px]">
              Students often jump straight to table filling without checking reachability. If an unreachable state is accepting, it will create erroneous distinctions that prevent valid states from being merged!
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-rose-900 dark:text-rose-200 space-y-1">
            <span className="font-bold text-sm block">2. Merging Based Only on 1-Step Lookahead</span>
            <p className="leading-relaxed text-[11px]">
              Never merge states just because their immediate next-state transitions look identical. Equivalence requires indistinguishability over ALL possible strings of any length.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-rose-900 dark:text-rose-200 space-y-1">
            <span className="font-bold text-sm block">3. Stopping the Algorithm Prematurely</span>
            <p className="leading-relaxed text-[11px]">
              In table-filling, you cannot stop after Round 1. You must continue making full passes over all unmarked pairs until a complete pass finishes with zero newly marked pairs (fixed point).
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-rose-900 dark:text-rose-200 space-y-1">
            <span className="font-bold text-sm block">4. Confusing NFA with DFA Minimization</span>
            <p className="leading-relaxed text-[11px]">
              The Myhill-Nerode algorithm applies strictly to Deterministic Finite Automata. An NFA must first be converted to a DFA via subset construction before minimization.
            </p>
          </div>
        </div>
      </div>

      {/* Section 5: High-Yield Viva Preparation FAQ */}
      <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 text-xs font-semibold mb-2">
            <Lightbulb className="w-3.5 h-3.5" />
            <span>Oral Exam & Viva Preparation</span>
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            12 High-Yield Viva Questions & Answers
          </h2>
          <p className="text-xs text-slate-500">
            Click on any question to view the concise, mathematically precise answer expected by professors.
          </p>
        </div>

        <div className="space-y-3">
          {VIVA_QUESTIONS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden transition-all"
              >
                <button
                  onClick={() => toggleFaq(idx)}
                  className="w-full p-4 text-left font-semibold text-xs sm:text-sm text-slate-800 dark:text-slate-100 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition"
                >
                  <span>{item.q}</span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  )}
                </button>

                {isOpen && (
                  <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-sans">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
