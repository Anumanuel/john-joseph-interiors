// Tiny coordination layer between the preloader and the hero entrance.
let done = false;
const listeners = new Set();

export function onIntroDone(fn) {
  if (done) {
    fn();
    return () => {};
  }
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function markIntroDone() {
  if (done) return;
  done = true;
  listeners.forEach((fn) => fn());
  listeners.clear();
}

export const isIntroDone = () => done;
