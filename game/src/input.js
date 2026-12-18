import { unlockAudio } from './audio.js';

// Delegate across renders so a click can only act on the current card ids.
export function bindInput(dispatch) {
  window.addEventListener('pointerdown', unlockAudio);
  window.addEventListener('pointerup', unlockAudio);
  document.addEventListener('click', event => {
    const target = event.target.closest('[data-action]');
    if (target) dispatch(target.dataset.action, target.dataset);
    else if (event.target.classList.contains('veil')) dispatch('close');
  });
  window.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    unlockAudio();
    const key = event.key.toLowerCase();
    const mapping = {
      arrowup: 'previous',
      arrowleft: 'previous',
      arrowdown: 'next',
      arrowright: 'next',
      ' ': 'end',
      enter: 'confirm',
      h: 'help',
      f: 'forecast',
      escape: 'escape',
      r: 'restart',
      m: 'sound',
    };
    const numbered = /^[1-7]$/.test(key);
    if (!numbered && !mapping[key]) return;
    if (key === 'enter' && document.activeElement.matches('button:focus-visible')) return;
    event.preventDefault();
    if (event.repeat && !key.startsWith('arrow')) return;
    dispatch(numbered ? 'select' : mapping[key], { index: Number(key) - 1 });
  });
}
