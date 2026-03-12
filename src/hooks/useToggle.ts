import { useState, useCallback } from 'react';

type ToggleHook = [boolean, () => void];

function useToggle(initialState = false): ToggleHook {
  const [state, setState] = useState(initialState);

  const toggle = useCallback(() => setState(pre => !pre), []);

  return [state, toggle];
}

export default useToggle;
