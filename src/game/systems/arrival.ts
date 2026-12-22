/**
 * The first look at the world waits for the learner's own body: before, the
 * loading screen lifted on a wooden stand-in that turned into Adam or Lina a
 * few seconds later. Never longer than `limit`: on a slow line the stand-in
 * is better than waiting.
 */
let shown = false;
const waiting = new Set<() => void>();

export function learnerShown(): void {
  shown = true;
  for (const go of [...waiting]) go();
}

export function whenLearnerShown(limit: number): Promise<void> {
  if (shown) return Promise.resolve();
  return new Promise((resolve) => {
    const go = () => {
      waiting.delete(go);
      window.clearTimeout(t);
      resolve();
    };
    const t = window.setTimeout(go, limit);
    waiting.add(go);
  });
}
