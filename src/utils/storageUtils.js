/**
 * LocalStorage management for saved DFA examples
 */

const STORAGE_KEY = 'dfa_simulator_saved_examples_v1';

export function loadSavedDFAs() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error('Failed to read saved DFAs from localStorage:', err);
    return [];
  }
}

export function saveDFAToStorage(name, dfa) {
  try {
    const saved = loadSavedDFAs();
    const id = 'custom_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
    const newEntry = {
      id,
      name: name || `Saved DFA (${new Date().toLocaleDateString()})`,
      createdAt: new Date().toISOString(),
      dfa,
    };
    saved.unshift(newEntry);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    return newEntry;
  } catch (err) {
    console.error('Failed to save DFA to localStorage:', err);
    throw new Error('Could not save DFA. Local storage may be full or disabled.');
  }
}

export function renameSavedDFA(id, newName) {
  try {
    const saved = loadSavedDFAs();
    const entry = saved.find(item => item.id === id);
    if (entry) {
      entry.name = newName;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
      return true;
    }
    return false;
  } catch (err) {
    console.error('Failed to rename DFA:', err);
    return false;
  }
}

export function deleteSavedDFA(id) {
  try {
    const saved = loadSavedDFAs();
    const filtered = saved.filter(item => item.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    return true;
  } catch (err) {
    console.error('Failed to delete saved DFA:', err);
    return false;
  }
}
