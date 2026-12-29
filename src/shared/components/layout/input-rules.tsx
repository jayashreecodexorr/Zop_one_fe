'use client';

import { useEffect } from 'react';
import { watchInputs } from '../../utils/input-rules';

/** Spaces, characters and length of what is typed in any input of the app. */
export function InputRules() {
  useEffect(watchInputs, []);
  return null;
}
