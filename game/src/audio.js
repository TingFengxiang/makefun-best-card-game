// Short envelopes keep repeated card sounds from masking the next action.
let context;
let master;
let muted = false;

export function unlockAudio() {
  if (!window.AudioContext) return;
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
  if (!context) {
    context = new AudioContext();
    master = context.createGain();
    master.gain.value = muted ? 0 : .35;
    master.connect(context.destination);
  }
  if (context.state === 'suspended') context.resume().catch(() => {});
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.setTargetAtTime(muted ? 0 : .35, context.currentTime, .008);
  return muted;
}

function pluck(freq, end, length, delay = 0, type = 'sine', volume = .4) {
  const t = context.currentTime + delay;
  const oscillator = context.createOscillator();
  const envelope = context.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(freq, t);
  oscillator.frequency.exponentialRampToValueAtTime(end, t + length);
  envelope.gain.setValueAtTime(.001, t);
  envelope.gain.exponentialRampToValueAtTime(volume, t + .009);
  envelope.gain.exponentialRampToValueAtTime(.001, t + length);
  oscillator.connect(envelope).connect(master);
  oscillator.start(t);
  oscillator.stop(t + length + .02);
}

export function sound(cue) {
  if (muted || !context) return;
  switch (cue) {
    case 'deal':
      for (let i = 0; i < 5; i++) pluck(220 + i * 35, 690, .08, i * .05, 'triangle', .16);
      break;
    case 'select':
      pluck(680, 740, .09, 0, 'sine', .18);
      break;
    case 'play':
      pluck(250, 77, .14);
      pluck(440, 440, .23, .04, 'triangle');
      break;
    case 'hit':
      pluck(146, 34, .38, 0, 'triangle', .65);
      pluck(90, 41, .31);
      break;
    case 'win':
    case 'loss': {
      const notes = cue === 'win' ? [294, 370, 440, 587, 740, 880] : [392, 330, 294, 220, 147];
      notes.forEach((note, i) => {
        pluck(note, note, .8, i * .145, 'triangle');
        pluck(note * 2, note * 2, .45, i * .145, 'sine', .1);
      });
      break;
    }
  }
}
