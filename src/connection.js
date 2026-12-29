// Decides when a dropped connection is worth mentioning. No DOM.

// Horizon closes every stream after about a minute and the browser reconnects at once,
// so wait before showing a drop, and a little longer before speaking about it.
export const DROP_NOTICE_DELAY = 2_000;
export const DROP_ALERT_DELAY = 5_000;

/**
 * Calls onDrop once if the connection stays down for `delay` ms, however many
 * retries fail, then onRecover once when it returns. A gap shorter than `delay`
 * calls neither.
 */
export function createDropWatcher({ delay, onDrop, onRecover = () => {} }) {
  let timer = null;
  let announced = false;

  function reset() {
    clearTimeout(timer);
    timer = null;
    announced = false;
  }

  return {
    /** Safe to call on every failed retry. */
    lost() {
      if (announced || timer !== null) return;
      timer = setTimeout(() => {
        timer = null;
        announced = true;
        onDrop();
      }, delay);
    },
    connected() {
      const recovered = announced;
      reset();
      if (recovered) onRecover();
    },
    /** Forget any drop without calling anything, for when the user presses Stop. */
    reset,
  };
}
