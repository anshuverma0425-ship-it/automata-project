import React, { useState, useEffect } from 'react';
import {
  loadSavedDFAs,
  deleteSavedDFA,
  renameSavedDFA,
} from '../utils/storageUtils.js';
import { exportDFAToJSON } from '../utils/exportUtils.js';
import {
  FolderArchive,
  Play,
  Edit2,
  Trash2,
  Download,
  Calendar,
  Layers,
  ArrowRight,
} from 'lucide-react';

export default function SavedExamplesPage({ onSelectDFA, onNavigateToEditor }) {
  const [savedList, setSavedList] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');

  const refreshList = () => {
    setSavedList(loadSavedDFAs());
  };

  useEffect(() => {
    refreshList();
  }, []);

  const handleDelete = (id, name) => {
    if (confirm(`Are you sure you want to delete "${name}"?`)) {
      deleteSavedDFA(id);
      refreshList();
    }
  };

  const handleStartRename = (entry) => {
    setEditingId(entry.id);
    setEditName(entry.name);
  };

  const handleSaveRename = (id) => {
    if (editName.trim()) {
      renameSavedDFA(id, editName.trim());
      setEditingId(null);
      refreshList();
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-16">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 text-xs font-semibold mb-1">
            <FolderArchive className="w-3.5 h-3.5" />
            <span>Local Browser Storage</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">
            Saved DFA Examples Library
          </h1>
          <p className="text-xs text-slate-500">
            Manage your custom created automata saved locally in browser storage.
          </p>
        </div>

        <button
          onClick={onNavigateToEditor}
          className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-sm transition"
        >
          <span>Create New DFA</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* List */}
      {savedList.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 p-12 rounded-3xl border border-slate-200 dark:border-slate-800 text-center space-y-3">
          <FolderArchive className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto" />
          <h3 className="font-bold text-slate-700 dark:text-slate-300 text-sm">
            No Saved DFAs Found
          </h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            You haven't saved any custom automata yet. Use the DFA Editor to create one and click "Save to Library".
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {savedList.map((item) => (
            <div
              key={item.id}
              className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:border-blue-400 dark:hover:border-blue-500 transition flex flex-col justify-between space-y-4"
            >
              <div>
                {/* Title or Rename input */}
                {editingId === item.id ? (
                  <div className="flex gap-2 mb-2">
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="flex-1 px-3 py-1 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none"
                    />
                    <button
                      onClick={() => handleSaveRename(item.id)}
                      className="px-3 py-1 bg-blue-600 text-white text-xs font-semibold rounded-lg"
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                      {item.name}
                    </h3>
                    <button
                      onClick={() => handleStartRename(item)}
                      className="text-slate-400 hover:text-slate-600 p-1"
                      title="Rename"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                  <Calendar className="w-3 h-3" />
                  <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                </div>

                {/* DFA summary badges */}
                <div className="flex flex-wrap gap-2 mt-3 font-mono text-[11px]">
                  <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                    Q: {item.dfa.states?.length || 0} states
                  </span>
                  <span className="px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300">
                    &Sigma;: [{item.dfa.alphabet?.join(', ')}]
                  </span>
                  <span className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300">
                    q0: {item.dfa.startState}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300">
                    F: [{item.dfa.finalStates?.join(', ')}]
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  onClick={() => onSelectDFA(item.dfa)}
                  className="flex items-center gap-1 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-sm transition"
                >
                  <Play className="w-3 h-3" />
                  <span>Load into Workspace</span>
                </button>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => exportDFAToJSON(item.dfa, `${item.name}.json`)}
                    className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
                    title="Export JSON"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(item.id, item.name)}
                    className="p-1.5 text-slate-400 hover:text-rose-500 transition"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
