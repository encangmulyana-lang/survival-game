// Emberwild sound — every effect is synthesized live with WebAudio, so the
// game ships no audio files and never touches the network. The context is
// created lazily on the first user gesture (browsers block audio before it).

export function createAudio() {
  const audio = { ctx: null, enabled: true, master: null };

  audio.ensure = () => {
    if (audio.ctx) {
      if (audio.ctx.state === 'suspended') audio.ctx.resume();
      return true;
    }
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      audio.ctx = new Ctx();
      audio.master = audio.ctx.createGain();
      audio.master.gain.value = 0.35;
      audio.master.connect(audio.ctx.destination);
      return true;
    } catch {
      return false;
    }
  };

  function tone(freq, dur, type, vol, slideTo) {
    if (!audio.enabled || !audio.ensure()) return;
    const t = audio.ctx.currentTime;
    const osc = audio.ctx.createOscillator();
    const gain = audio.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain);
    gain.connect(audio.master);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function noise(dur, vol, filterFreq) {
    if (!audio.enabled || !audio.ensure()) return;
    const t = audio.ctx.currentTime;
    const len = Math.max(1, Math.floor(audio.ctx.sampleRate * dur));
    const buffer = audio.ctx.createBuffer(1, len, audio.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = audio.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = audio.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;
    const gain = audio.ctx.createGain();
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(audio.master);
    src.start(t);
  }

  audio.toggle = () => {
    audio.enabled = !audio.enabled;
    return audio.enabled;
  };
  audio.chop = () => {
    noise(0.08, 0.5, 900);
    tone(140, 0.09, 'triangle', 0.4, 70);
  };
  audio.mine = () => {
    tone(220, 0.07, 'square', 0.25, 160);
    noise(0.05, 0.3, 2400);
  };
  audio.pick = () => tone(660, 0.12, 'sine', 0.4, 990);
  audio.pickup = () => {
    tone(520, 0.08, 'sine', 0.35);
    setTimeout(() => tone(780, 0.1, 'sine', 0.35), 70);
  };
  audio.eat = () => {
    tone(300, 0.1, 'sine', 0.4, 420);
    setTimeout(() => tone(420, 0.1, 'sine', 0.35, 520), 90);
  };
  audio.craft = () => {
    tone(392, 0.1, 'triangle', 0.4);
    setTimeout(() => tone(523, 0.12, 'triangle', 0.4), 90);
    setTimeout(() => tone(659, 0.16, 'triangle', 0.4), 180);
  };
  audio.hurt = () => {
    tone(180, 0.22, 'sawtooth', 0.5, 70);
    noise(0.15, 0.3, 500);
  };
  audio.growl = () => tone(90, 0.5, 'sawtooth', 0.35, 55);
  audio.wolfDie = () => {
    tone(320, 0.25, 'sawtooth', 0.4, 60);
    noise(0.2, 0.25, 700);
  };
  audio.fire = () => noise(0.3, 0.2, 1400);
  audio.day = () => {
    tone(523, 0.18, 'sine', 0.35);
    setTimeout(() => tone(659, 0.18, 'sine', 0.35), 140);
    setTimeout(() => tone(784, 0.3, 'sine', 0.35), 280);
  };
  audio.night = () => {
    tone(220, 0.4, 'sine', 0.3, 165);
    setTimeout(() => tone(165, 0.5, 'sine', 0.3, 110), 200);
  };
  audio.gameOver = () => {
    tone(392, 0.3, 'triangle', 0.4, 370);
    setTimeout(() => tone(311, 0.3, 'triangle', 0.4, 294), 260);
    setTimeout(() => tone(233, 0.6, 'triangle', 0.4, 220), 520);
  };
  audio.click = () => tone(880, 0.05, 'sine', 0.25);
  return audio;
}
