import React, { useState, useMemo, useEffect } from 'react';
import Navbar from './components/Navbar.jsx';
import Dashboard from './pages/Dashboard.jsx';
import DFAEditor from './components/DFAEditor.jsx';
import MinimizationSteps from './components/MinimizationSteps.jsx';
import ComparisonView from './components/ComparisonView.jsx';
import StringTester from './components/StringTester.jsx';
import LearnPage from './pages/LearnPage.jsx';
import SavedExamplesPage from './pages/SavedExamplesPage.jsx';

import { SAMPLE_DFAS } from './data/sampleDFAs.js';
import { minimizeByTableFilling } from './algorithms/tableFilling.js';
import { minimizeByPartitionRefinement } from './algorithms/partitionRefinement.js';
import { verifyEquivalence } from './algorithms/verifyEquivalence.js';
import { saveDFAToStorage } from './utils/storageUtils.js';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [darkMode, setDarkMode] = useState(false);
  const [algorithmMode, setAlgorithmMode] = useState('table-filling');
  const [toastMessage, setToastMessage] = useState(null);

  // Active working DFA (defaults to textbook classic sample)
  const [currentDFA, setCurrentDFA] = useState(SAMPLE_DFAS[0].dfa);

  // Sync dark mode class with root html
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Show temporary toast
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // Compute table filling minimization result
  const tableFillingResult = useMemo(() => {
    try {
      return minimizeByTableFilling(currentDFA);
    } catch (err) {
      console.error('Table-filling computation error:', err);
      return null;
    }
  }, [currentDFA]);

  // Compute partition refinement minimization result
  const partitionRefinementResult = useMemo(() => {
    try {
      return minimizeByPartitionRefinement(currentDFA);
    } catch (err) {
      console.error('Partition refinement error:', err);
      return null;
    }
  }, [currentDFA]);

  // Exact Equivalence Verification (Product Automaton BFS)
  const equivalenceVerification = useMemo(() => {
    if (!currentDFA || !tableFillingResult?.minimizedDFA) return null;
    try {
      return verifyEquivalence(currentDFA, tableFillingResult.minimizedDFA);
    } catch (err) {
      console.error('Equivalence verification error:', err);
      return null;
    }
  }, [currentDFA, tableFillingResult?.minimizedDFA]);

  // Load sample handler
  const handleSelectSample = (sampleId) => {
    const sample = SAMPLE_DFAS.find((s) => s.id === sampleId);
    if (sample) {
      setCurrentDFA(sample.dfa);
      showToast(`Loaded "${sample.name}"`);
    }
  };

  // Save to user library
  const handleSaveToLibrary = (dfa) => {
    try {
      saveDFAToStorage('Custom DFA', dfa);
      showToast('Saved to Saved Examples Library');
    } catch (err) {
      alert('Could not save DFA to localStorage.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200">
      {/* Top Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        sampleDFAs={SAMPLE_DFAS}
        onSelectSample={handleSelectSample}
      />

      {/* Main Content View Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'dashboard' && (
          <Dashboard
            currentDFA={currentDFA}
            tableFillingResult={tableFillingResult}
            onNavigate={setActiveTab}
            onLoadSample={handleSelectSample}
          />
        )}

        {activeTab === 'editor' && (
          <DFAEditor
            currentDFA={currentDFA}
            onSaveDFA={(newDfa) => {
              setCurrentDFA(newDfa);
              showToast('DFA updated successfully');
            }}
            onNavigateToMinimization={() => setActiveTab('minimize')}
            onSaveToLibrary={handleSaveToLibrary}
          />
        )}

        {activeTab === 'minimize' && (
          <MinimizationSteps
            tableFillingResult={tableFillingResult}
            partitionRefinementResult={partitionRefinementResult}
            algorithmMode={algorithmMode}
            setAlgorithmMode={setAlgorithmMode}
          />
        )}

        {activeTab === 'compare' && (
          <ComparisonView
            originalDFA={currentDFA}
            tableFillingResult={tableFillingResult}
            equivalenceVerification={equivalenceVerification}
          />
        )}

        {activeTab === 'tester' && (
          <StringTester
            originalDFA={currentDFA}
            minimizedDFA={tableFillingResult?.minimizedDFA}
            equivalenceVerification={equivalenceVerification}
          />
        )}

        {activeTab === 'learn' && <LearnPage />}

        {activeTab === 'saved' && (
          <SavedExamplesPage
            onSelectDFA={(dfa) => {
              setCurrentDFA(dfa);
              setActiveTab('minimize');
              showToast('Loaded saved DFA into workspace');
            }}
            onNavigateToEditor={() => setActiveTab('editor')}
          />
        )}
      </main>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 text-xs font-semibold shadow-2xl flex items-center gap-2 animate-bounce">
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Academic Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 py-4 text-center text-xs text-slate-500">
        <p>
          DFA Minimization Simulator &mdash; Interactive Automata Theory Learning Platform &bull; Built with React &amp; Vite
        </p>
      </footer>
    </div>
  );
}
