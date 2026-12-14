import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const Ctx = createContext(null);
const KEY = 'releasepilot.currentRelease';

function readStored() {
  try { return localStorage.getItem(KEY) || null; } catch { return null; }
}

/** Remembers which release the sidebar links should open. */
export function ReleaseProvider({ children }) {
  const [currentId, setId] = useState(readStored);
  const setCurrentId = useCallback((id) => {
    setId(id);
    try { if (id) localStorage.setItem(KEY, id); else localStorage.removeItem(KEY); } catch { /* storage unavailable */ }
  }, []);
  const value = useMemo(() => ({ currentId, setCurrentId }), [currentId, setCurrentId]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useCurrentRelease = () => useContext(Ctx);
