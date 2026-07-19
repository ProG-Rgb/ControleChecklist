import { describe, expect, it } from 'vitest';
import { mergeCollections } from './storage';

describe('mergeCollections', () => {
  it('prefere registros remotos e preserva os que existem apenas localmente', () => {
    const local = [{ id: '1', name: 'Local' }];
    const remote = [{ id: '1', name: 'Remoto' }, { id: '2', name: 'Novo remoto' }];

    expect(mergeCollections(local, remote)).toEqual([
      { id: '1', name: 'Remoto' },
      { id: '2', name: 'Novo remoto' },
    ]);
  });
});
