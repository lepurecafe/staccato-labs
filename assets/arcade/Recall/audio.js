// Original instruments for 회수. All samples are synthesized locally and cached.
(() => {
  'use strict';

  const rate = 32000;
  const tau = 2 * Math.PI;
  const { sin, exp, min, max } = Math;
  const steps = [0, 3, 5, 7, 10, 12]; // D, F, G, A, C, D
  const tune = semitones => 2 ** (semitones / 12);
  const panOf = p => max(-1, min(1, Number(p) || 0));
  const slotOf = n => max(0, min(5, n | 0));

  // Short modal strikes, pitch sweeps and filtered noise. Avoid allocating an
  // oscillator/filter graph for every enemy in a large simultaneous cut.
  function sample(ctx, name) {
    let seed = 15485863;
    const noise = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 2147483648 - 1;
    };
    const mono = (duration, fn) => {
      const n = Math.floor(duration * rate);
      const buffer = ctx.createBuffer(1, n, rate);
      const out = buffer.getChannelData(0);
      for (let i = 0; i < n; i++) {
        const t = i / rate;
        out[i] = fn(t) * min(1, i / 12, (n - 1 - i) / 320);
      }
      return buffer;
    };
    let low = 0, high = 0;
    const air = (a, b) => {
      const n = noise();
      low += (n - low) * a;
      high += (n - high) * b;
      return low - high;
    };
    switch (name) {
      case 'rain': {
        const buf = ctx.createBuffer(2, 4 * rate, rate);
        for (let c = 0; c < 2; c++) {
          const out = buf.getChannelData(c);
          for (let i = 0; i < out.length; i++) out[i] = air(.49, .063);
          for (let j = 0; j < 115; j++) {
            const start = Math.floor((noise() + 1) * out.length / 2);
            const hz = 1200 + noise() * 670;
            for (let i = 0; i < 1250; i++) {
              const t = i / rate;
              out[(start + i) % out.length] +=
                (.14 * sin(tau * (hz + 1700 * t) * t) + noise() * .25) * exp(-90 * t);
            }
          }
        }
        return buf;
      }
      case 'string': return mono(1.65, t => {
        const p = tau * 146.832 * (t + .0004 * (1 - exp(-36 * t)));
        return (.55 * sin(p) + .13 * sin(p * 1.004)) * exp(-3.9 * t)
          + .27 * sin(2.003 * p) * exp(-6 * t) + .16 * sin(3.012 * p) * exp(-7 * t)
          + (.13 * sin(5.04 * p) + .11 * sin(7.1 * p)) * exp(-15 * t)
          + .48 * air(.65, .06) * exp(-80 * t);
      });
      case 'reed': return mono(1.82, t => {
        const p = tau * 293.665 * t + .47 * sin(tau * 4.8 * t) - 3.8 * (1 - exp(-16 * t));
        return (.58 * sin(p) + .21 * sin(2 * p) + .1 * sin(3 * p) + .25 * air(.33, .08))
          * (1 - exp(-12 * t)) * min(1, (1.82 - t) * 1.5) * (.91 + .09 * sin(23 * t));
      });
      case 'drum': return mono(.92, t =>
        (.79 * sin(tau * (68 * t + 1.85 * (1 - exp(-45 * t)))) * exp(-6 * t)
        + .28 * sin(tau * 143 * t) * exp(-13 * t) + .15 * sin(tau * 218 * t) * exp(-16 * t)
        + 1.1 * air(.17, .015) * exp(-57 * t)));
      case 'wood': return mono(.16, t =>
        (.7 * sin(2312 * t) + .3 * sin(4956 * t) + air(.62, .03)) * exp(-42 * t));
      case 'steel': return mono(.83, t => {
        const p = tau * 587.33 * t;
        return (.56 * sin(p) + .26 * sin(p * 1.006)) * exp(-6 * t)
          + .23 * sin(2.76 * p) * exp(-10 * t) + .13 * sin(5.42 * p) * exp(-16 * t)
          + (.22 * sin(7.93 * p) + .54 * air(.95, .39)) * exp(-36 * t);
      });
      case 'cut': return mono(.29, t => {
        const p = tau * (410 * t + 9.2 * (1 - exp(-50 * t)));
        return (1.4 * air(.96, .077) + .27 * sin(p)) * exp(-31 * t) +
          (.31 * sin(7654 * t) + .19 * sin(21194 * t)) * exp(-17 * t);
      });
      case 'swish': return mono(.24, t =>
        4.1 * air(.11 + .71 * exp(-15 * t), .045) * (1 - exp(-58 * t)) * exp(-20 * t));
      case 'draw': return mono(.49, t => {
        const pulse = exp(-16 * Math.abs(t - .084));
        return (2.5 * air(.12 + .55 * pulse, .027) * pulse +
          .34 * sin(tau * t * (171 + 670 * t)) * (1 - exp(-60 * t)) * exp(-10 * t));
      });
      case 'alarm': return mono(.54, t => {
        const p = tau * t * (335 + 220 * t);
        return (.51 * sin(p) + .23 * sin(p * 1.022) + .14 * sin(p * 3))
          * min(1, t * 22, (.54 - t) * 7);
      });
    }
  }

  // Two-bar drum cells on an eighth-note grid. Every fourth bar makes room
  // for the blade pitches, which share the score's pentatonic scale.
  const scores = [
    [0, null, null, null, 7, null, null, null, -5, null, null, 0, null, null, 3, null],
    [0, null, null, 7, 12, null, 7, null, -5, null, 0, null, 3, null, 7, null],
    [0, 7, 0, null, 12, 7, 10, null, -5, 0, 3, null, 7, 12, 7, null],
  ];

  class RecallSound {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.paused = false;
      this.playing = false;
      this.wave = 1;
      this.slots = new Map();
      this.clips = new Map();
      this.voices = new Set();
      this.last = new Map();
      this.timer = null;
    }

    unlock() {
      if (this.unsupported) return;
      try {
        if (!this.ctx) {
          const Context = window.AudioContext || window.webkitAudioContext;
          if (!Context) { this.unsupported = true; return; }
          const ctx = this.ctx = new Context({ latencyHint: 'interactive' });
          const master = this.master = ctx.createGain();
          const music = this.music = ctx.createGain();
          const filter = ctx.createBiquadFilter();
          filter.type = 'highpass';
          filter.frequency.value = 34;
          filter.Q.value = .62;
          music.connect(master);
          master.connect(filter);
          // Tame coincident strikes without pumping the ambience.
          const soft = ctx.createWaveShaper();
          soft.curve = Float32Array.from({ length: 2049 }, (_, i) => .91 * Math.tanh((i / 1024 - 1) * 1.3));
          filter.connect(soft);
          soft.connect(ctx.destination);
          master.gain.value = this.muted || this.paused ? 0 : .84;
          if (this.playing) this._startMusic();
        }
        if (this.ctx.state !== 'running' && this.ctx.state !== 'closed') {
          this.ctx.resume().catch(() => {});
        }
      } catch {
        // Some embedded browsers disable Web Audio. Keep gameplay usable.
        this.unsupported = true;
        this._stopMusic();
        this.ctx?.close?.().catch(() => {});
        this.ctx = null;
      }
    }

    mute(flag) { this._toggle('muted', !!flag); }
    pause(flag) { this._toggle('paused', !!flag); }

    _toggle(key, flag) {
      if (this[key] === flag) return;
      this[key] = flag;
      if (!this.ctx) return;
      const quiet = this.muted || this.paused;
      const now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setTargetAtTime(quiet ? 0 : .84, now, .009);
      if (quiet) {
        this._stopMusic();
        this._fade(false);
      } else if (this.playing) this._startMusic();
    }

    _fade(musicOnly) {
      const now = this.ctx?.currentTime || 0;
      for (const v of this.voices) {
        if (musicOnly && !v.music) continue;
        v.level.gain.setTargetAtTime(0, now, .007);
        v.source.stop(now + .032);
        this.voices.delete(v);
      }
    }

    _play(name, gain, speed = 1, pan = 0, after = 0, music = false) {
      const ctx = this.ctx;
      if (!ctx || this.muted || this.paused || this.voices.size >= (music ? 38 : 54)) return;
      if (!this.clips.has(name)) this.clips.set(name, sample(ctx, name));
      const source = ctx.createBufferSource(), level = ctx.createGain();
      source.buffer = this.clips.get(name);
      source.playbackRate.value = speed;
      source.loop = name === 'rain';
      source.connect(level);
      level.gain.value = gain;
      const output = music ? this.music : this.master;
      let panner;
      if (pan && ctx.createStereoPanner) {
        panner = ctx.createStereoPanner();
        panner.pan.value = panOf(pan) * .77;
        level.connect(panner);
        panner.connect(output);
      } else level.connect(output);
      const voice = { source, level, music };
      this.voices.add(voice);
      source.onended = () => {
        this.voices.delete(voice);
        source.disconnect();
        level.disconnect();
        panner?.disconnect();
      };
      source.start(ctx.currentTime + max(0, after));
    }

    _stopMusic() {
      clearInterval(this.timer);
      this.timer = null;
      this._fade(true);
    }

    _startMusic() {
      if (!this.ctx || this.muted || this.paused) return;
      this._stopMusic();
      this._play('rain', .055, 1, 0, 0, true);
      const beat = 30 / [84, 96, 108][this.wave - 1];
      let index = 0, next = this.ctx.currentTime + .075;
      const queue = () => {
        const now = this.ctx.currentTime;
        // Skip missed beats after a stalled frame. Never burst to catch up.
        if (next < now - .05) next = now + .025;
        while (next < now + .12) {
          const i = index % 16, w = this.wave;
          const after = max(0, next - now);
          const at = (name, volume, pitch, pan = 0) =>
            this._play(name, volume, tune(pitch), pan, after, true);
          const note = scores[w - 1][i];
          const quiet = index % 32 >= 26;
          if (!quiet) {
            if (i % 8 === 0) at('drum', .177, i === 0 ? -2 : 0);
            else if (i % 8 === 3 || (w > 1 && i % 4 === 2)) at('drum', .089, 5);
            if (i % 4 === 2 || (w === 3 && i % 4 === 1)) at('wood', .042, 5, .41);
            if (note !== null) at('string', i % 4 === 0 ? .117 : .073, note, -.26);
          }
          if (index % 32 === 10 || index % 32 === 24) {
            at('reed', .049, (index % 32 === 10 ? 7 : 0) + (index % 64 >= 32 ? 3 : 0), .38);
          }
          index++;
          next += beat;
        }
      };
      queue();
      this.timer = setInterval(queue, 45);
    }

    _once(id, gap) {
      const now = this.ctx.currentTime;
      if (now - (this.last.get(id) ?? -1) < gap) return false;
      this.last.set(id, now);
      return true;
    }

    event(name, data = {}) {
      const slot = slotOf(data.slot), pan = panOf(data.pan);
      if (name === 'ready') {
        this.playing = false;
        this._stopMusic();
        this._fade(false);
        this.slots.clear();
        this.last.clear();
        return;
      }
      if (name === 'start' || name === 'wave') {
        const wave = name === 'start' ? 1 : max(1, min(3, data.wave | 0));
        if (name === 'start') {
          this._fade(false);
          this.last.clear();
        }
        this.slots.clear();
        const restart = name === 'start' || !this.playing || wave !== this.wave || this.timer === null;
        this.wave = wave;
        this.playing = true;
        if (restart) this._startMusic();
      } else if (name === 'win' || name === 'lose' || name === 'upgrade') {
        this.playing = false;
        this._stopMusic();
      } else if (name === 'throw' || name === 'stick') this.slots.set(slot, pan);
      else if (name === 'catch') this.slots.delete(slot);
      if (!this.ctx || this.paused || this.muted) return;
      const play = (key, volume, pitch = 0, p = pan, dt = 0) =>
        this._play(key, volume, tune(pitch), p, dt);
      const phrase = (pitches, gap, gain) => pitches.forEach((n, i) =>
        play('string', gain, n, i % 2 ? .27 : -.27, i * gap));
      switch (name) {
        case 'start': case 'wave':
          if (this._once('wave', .18)) phrase([0, 7, 12], .075, .143);
          break;
        case 'throw':
          play('swish', .34, 3 + slot * .55);
          play('steel', .092, steps[slot], pan, .012);
          break;
        case 'stick':
          play('wood', .2, 2 + slot);
          play('cut', .115, 5);
          break;
        case 'recall': {
          const count = max(1, min(6, data.count | 0));
          const order = [...this.slots.keys()].sort((a, b) => a - b);
          for (let i = 0; order.length < count; i++) if (!order.includes(i)) order.push(i);
          const at = this.ctx.currentTime;
          const gain = this.music.gain;
          gain.cancelScheduledValues(at);
          gain.setTargetAtTime(.43, at, .014);
          gain.setTargetAtTime(1, at + .16, .11);
          play('draw', .33);
          play('drum', .18, 4, 0, .064);
          order.slice(0, count).forEach((n, i) => {
            play('steel', .205 - .009 * count, steps[n], this.slots.get(n) || 0, .022 + i * .04);
          });
          break;
        }
        case 'slice':
          if (this._once('slice', .021)) {
            play('cut', data.kill ? .41 : .31, (slot - 2) * .78);
            play('wood', .19, -4);
          }
          if (data.kill && this._once('kill', .067)) {
            play('drum', .225, 1);
            play('string', .16, 12 + steps[slotOf((data.streak | 0) - 1)], pan, .013);
          }
          break;
        case 'catch':
          if (this._once('catch', .018)) play('wood', .092, 9);
          break;
        case 'cut':
          if (this._once('cut', .051)) {
            play('cut', .25, 9);
            play('steel', .147, 12, pan, .008);
          }
          break;
        case 'combo':
          if (data.kills >= 2 && this._once('combo', .15)) {
            play('drum', .245, -3);
            phrase(data.kills >= 5 ? [7, 12, 19, 24] : [7, 12, 19], .042, .147);
          }
          break;
        case 'dash': play('swish', .39, -7); break;
        case 'burst': play('drum', .18, -11); play('swish', .16, -5); break;
        case 'hurt': play('drum', .44, -6); play('cut', .32, -14); break;
        case 'charge': if (this._once('charge', .17)) play('alarm', .13); break;
        case 'shoot':
          if (this._once('shoot', .04)) { play('swish', .2, 8); play('wood', .12, 13); }
          break;
        case 'upgrade': phrase([0, 7, 12, 15], .12, .182); break;
        case 'select': phrase([7, 19], .05, .15); break;
        case 'win':
          play('drum', .29, -3);
          phrase([0, 7, 12, 17, 19, 24], .126, .22);
          play('reed', .073, 0, .3, .585);
          break;
        case 'lose': play('drum', .32, -6); phrase([7, 3, 0, -12], .225, .18); break;
        case 'ui': if (this._once('ui', .035)) play('string', .11, 19); break;
        case 'empty': if (this._once('empty', .15)) play('wood', .154, -10); break;
      }
    }
  }
  window.RecallSound = RecallSound;
})();
