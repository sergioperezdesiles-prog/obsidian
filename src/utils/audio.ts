// Robust browser-native Web Audio API synthesizer for the horror ambiance.
class HorrorSynthesizer {
  private ctx: AudioContext | null = null;
  private masterVolume: GainNode | null = null;
  private muted: boolean = false;
  
  // Drone Nodes
  private osc1: OscillatorNode | null = null;
  private osc2: OscillatorNode | null = null;
  private droneGain: GainNode | null = null;
  private lfo: OscillatorNode | null = null;
  
  // Heartbeat State
  private heartbeatInterval: any = null;
  private nextHeartbeatTime: number = 0;
  private currentHealthPercent: number = 1.0;

  constructor() {
    // Lazy loaded upon first user interaction to satisfy browser requirements
  }

  init() {
    if (this.ctx) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      
      this.ctx = new AudioCtx();
      this.masterVolume = this.ctx.createGain();
      this.masterVolume.gain.setValueAtTime(this.muted ? 0 : 0.4, this.ctx.currentTime);
      this.masterVolume.connect(this.ctx.destination);
      
      // Start drone and heartbeat loops
      this.startDrone();
      this.startHeartbeatLoop();
    } catch (e) {
      console.error("Web Audio API not supported or blocked: ", e);
    }
  }

  setMute(mute: boolean) {
    this.muted = mute;
    if (this.masterVolume && this.ctx) {
      const targetGain = mute ? 0 : 0.4;
      this.masterVolume.gain.setTargetAtTime(targetGain, this.ctx.currentTime, 0.1);
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  private startDrone() {
    if (!this.ctx || !this.masterVolume) return;

    try {
      // Base low-frequency hum
      this.osc1 = this.ctx.createOscillator();
      this.osc2 = this.ctx.createOscillator();
      this.droneGain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      this.osc1.type = 'sawtooth';
      this.osc1.frequency.setValueAtTime(55, this.ctx.currentTime); // Low A

      this.osc2.type = 'triangle';
      this.osc2.frequency.setValueAtTime(55.5, this.ctx.currentTime); // Slight detune for chorus rumble

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(100, this.ctx.currentTime);
      filter.Q.setValueAtTime(4, this.ctx.currentTime);

      // Amplitude LFO to create tension surges
      this.lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      this.lfo.frequency.setValueAtTime(0.2, this.ctx.currentTime); // 1 surge every 5 seconds
      lfoGain.gain.setValueAtTime(0.08, this.ctx.currentTime);

      this.lfo.connect(lfoGain);
      lfoGain.connect(this.droneGain.gain);

      // Base volume of drone
      this.droneGain.gain.setValueAtTime(0.12, this.ctx.currentTime);

      // Attach nodes
      this.osc1.connect(filter);
      this.osc2.connect(filter);
      filter.connect(this.droneGain);
      this.droneGain.connect(this.masterVolume);

      this.osc1.start();
      this.osc2.start();
      this.lfo.start();
    } catch (err) {
      console.warn("Drone sound fail: ", err);
    }
  }

  setDroneIntensity(timeSurvivedSec: number) {
    if (!this.ctx || !this.osc1 || !this.osc2) return;
    try {
      const scaleMultiplier = Math.min(timeSurvivedSec / 120, 1); // Max out intensifier at 2 minutes
      const baseFreq = 55 + (scaleMultiplier * 15); // Ramp up from 55Hz to 70Hz
      
      this.osc1.frequency.setTargetAtTime(baseFreq, this.ctx.currentTime, 5);
      this.osc2.frequency.setTargetAtTime(baseFreq + 0.5, this.ctx.currentTime, 5);
      
      if (this.lfo) {
        // LFO speeds up as gameplay intensifies
        const targetSpeed = 0.2 + (scaleMultiplier * 0.8); // up to 1Hz
        this.lfo.frequency.setTargetAtTime(targetSpeed, this.ctx.currentTime, 5);
      }
    } catch (e) {}
  }

  private startHeartbeatLoop() {
    const playPulse = () => {
      if (!this.ctx || this.muted) return;
      
      // Calculate delay based on player health percentage (slower at full health, racing at warning levels)
      // 100% -> 1.4s interval; 20% -> 0.4s interval
      const delay = 0.4 + (this.currentHealthPercent * 1.0);
      
      this.playHeartbeatSound();
      
      this.heartbeatInterval = setTimeout(playPulse, delay * 1000);
    };

    playPulse();
  }

  updateHealthContext(percent: number) {
    this.currentHealthPercent = Math.max(0, Math.min(percent, 1));
  }

  private playHeartbeatSound() {
    if (!this.ctx || !this.masterVolume || this.muted) return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(45, this.ctx.currentTime); // Deep punchy heartbeat fundamental
      
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(80, this.ctx.currentTime);

      gain.gain.setValueAtTime(0, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.6 * (1.3 - this.currentHealthPercent), this.ctx.currentTime + 0.05); // Louder when closer to death
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.35);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterVolume);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.4);

      // Dubbed second beat (lub-dub)
      setTimeout(() => {
        if (!this.ctx || !this.masterVolume || this.muted) return;
        const osc2 = this.ctx.createOscillator();
        const gain2 = this.ctx.createGain();
        const filter2 = this.ctx.createBiquadFilter();

        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(40, this.ctx.currentTime);
        
        filter2.type = 'lowpass';
        filter2.frequency.setValueAtTime(70, this.ctx.currentTime);

        gain2.gain.setValueAtTime(0, this.ctx.currentTime);
        gain2.gain.linearRampToValueAtTime(0.4 * (1.3 - this.currentHealthPercent), this.ctx.currentTime + 0.05);
        gain2.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.3);

        osc2.connect(filter2);
        filter2.connect(gain2);
        gain2.connect(this.masterVolume);

        osc2.start();
        osc2.stop(this.ctx.currentTime + 0.3);
      }, 150);

    } catch (err) {}
  }

  // Tactical Alert triggers (when game transitions/assassin spawn)
  playWarningAlert() {
    this.createPingSound(220, 0.15, 'triangle', 0.2);
    setTimeout(() => {
      this.createPingSound(147, 0.4, 'triangle', 0.25);
    }, 120);
  }

  playClick() {
    this.createPingSound(1200, 0.05, 'sine', 0.08);
  }

  playPickup() {
    if (!this.ctx || !this.masterVolume) return;
    try {
      const now = this.ctx.currentTime;
      // Arpeggiated high frequency chime
      this.createPingSound(523.25, 0.1, 'sine', 0.15); // C5
      setTimeout(() => this.createPingSound(659.25, 0.1, 'sine', 0.15), 60); // E5
      setTimeout(() => this.createPingSound(783.99, 0.15, 'sine', 0.15), 120); // G5
      setTimeout(() => this.createPingSound(1046.50, 0.25, 'sine', 0.2), 180); // C6
    } catch (e) {}
  }

  playDamage() {
    if (!this.ctx || !this.masterVolume) return;
    try {
      const osc = this.ctx.createOscillator();
      const oscMod = this.ctx.createOscillator();
      const modGain = this.ctx.createGain();
      const gain = this.ctx.createGain();
      
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(45, this.ctx.currentTime + 0.4);

      oscMod.type = 'sine';
      oscMod.frequency.setValueAtTime(60, this.ctx.currentTime);
      modGain.gain.setValueAtTime(50, this.ctx.currentTime);

      gain.gain.setValueAtTime(0.4, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.5);

      oscMod.connect(modGain);
      modGain.connect(osc.frequency);
      osc.connect(gain);
      gain.connect(this.masterVolume);

      oscMod.start();
      osc.start();
      oscMod.stop(this.ctx.currentTime + 0.5);
      osc.stop(this.ctx.currentTime + 0.5);
    } catch(e){}
  }

  playShieldBreak() {
    if (!this.ctx || !this.masterVolume) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(800, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(100, this.ctx.currentTime + 0.3);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(600, this.ctx.currentTime);
      filter.Q.setValueAtTime(10, this.ctx.currentTime);

      gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.3);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterVolume);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.3);
    } catch (e) {}
  }

  playEmpUse() {
    if (!this.ctx || !this.masterVolume) return;
    try {
      const osc = this.ctx.createOscillator();
      const noise = this.ctx.createOscillator(); // Static-like pitch sweeping fast
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = 'square';
      osc.frequency.setValueAtTime(40, this.ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(1200, this.ctx.currentTime + 0.5);

      filter.type = 'highpass';
      filter.frequency.setValueAtTime(300, this.ctx.currentTime);

      gain.gain.setValueAtTime(0.35, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.6);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterVolume);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.6);
    } catch (e) {}
  }

  playDeath() {
    if (!this.ctx || !this.masterVolume) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(110, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(25, this.ctx.currentTime + 1.2);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(200, this.ctx.currentTime);

      gain.gain.setValueAtTime(0.5, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 1.5);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterVolume);

      osc.start();
      osc.stop(this.ctx.currentTime + 1.5);
    } catch (e) {}
  }

  private createPingSound(freq: number, duration: number, type: OscillatorType, maxGain: number) {
    if (!this.ctx || !this.masterVolume || this.muted) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

      gain.gain.setValueAtTime(maxGain, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(this.masterVolume);

      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch (err) {}
  }

  cleanup() {
    if (this.heartbeatInterval) {
      clearTimeout(this.heartbeatInterval);
    }
    
    try {
      if (this.osc1) { this.osc1.stop(); }
      if (this.osc2) { this.osc2.stop(); }
      if (this.lfo) { this.lfo.stop(); }
    } catch (e) {}
    
    if (this.ctx) {
      this.ctx.close();
      this.ctx = null;
    }
  }
}

export const horrorAudio = new HorrorSynthesizer();
