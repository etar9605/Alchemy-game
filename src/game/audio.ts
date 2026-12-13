// Cozy Background Music (YouTube IFrame API with Web Audio lute fallback) & Procedural Potion SFX

const BGM_YOUTUBE_PLAYLIST = ['_B4NpBJIKq0', 'xqys7ZhFs_M'] as const;
const BGM_DEFAULT_VOLUME = 42;

interface YTPlayer {
  playVideo: () => void;
  pauseVideo: () => void;
  stopVideo: () => void;
  loadVideoById?: (videoId: string) => void;
  cueVideoById?: (videoId: string) => void;
  mute: () => void;
  unMute: () => void;
  setVolume: (volume: number) => void;
  getPlayerState: () => number;
  destroy: () => void;
}

interface YTNamespace {
  Player: new (
    elementId: string | HTMLElement,
    options: {
      height?: string | number;
      width?: string | number;
      videoId?: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (e: { target: YTPlayer }) => void;
        onStateChange?: (e: { data: number; target: YTPlayer }) => void;
        onError?: () => void;
      };
    },
  ) => YTPlayer;
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

class CozyAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  // Background music is OFF by default and only plays when enabled by the player (persisted in save data).
  private musicEnabled = false;
  private bgmTimer: number | null = null;
  private step = 0;
  private masterGain: GainNode | null = null;

  // YouTube IFrame Player state
  private ytPlayer: YTPlayer | null = null;
  private ytReady = false;
  private ytLoading = false;
  private ytFailed = false;
  private ytContainer: HTMLDivElement | null = null;
  private unlockListenersBound = false;
  private currentTrackIndex = 0;
  private failedTrackIndices = new Set<number>();

  // D Dorian warm medieval fantasy progression (Hz) — used only as fallback if YouTube cannot load
  private readonly melodyPattern = [
    293.66, 349.23, 440.0, 523.25, 440.0, 392.0, 349.23, 329.63,
    293.66, 392.0, 440.0, 587.33, 523.25, 440.0, 392.0, 349.23,
    261.63, 329.63, 392.0, 440.0, 392.0, 349.23, 329.63, 293.66,
    220.0, 293.66, 349.23, 440.0, 392.0, 329.63, 293.66, 0,
  ];
  private readonly bassPattern = [
    146.83, 0, 0, 0, 146.83, 0, 0, 0,
    174.61, 0, 0, 0, 196.0, 0, 0, 0,
    130.81, 0, 0, 0, 146.83, 0, 0, 0,
    110.0, 0, 0, 0, 146.83, 0, 0, 0,
  ];

  private bindAutoplayUnlock() {
    if (typeof window === 'undefined' || this.unlockListenersBound) return;
    this.unlockListenersBound = true;
    const handleUnlock = () => {
      if (!this.musicEnabled || this.muted) return;
      this.ensureYouTubePlayer();
      if (this.ytReady && this.ytPlayer && !this.ytFailed) {
        try {
          this.ytPlayer.unMute();
          this.ytPlayer.setVolume(BGM_DEFAULT_VOLUME);
          const state = this.ytPlayer.getPlayerState?.();
          // 1 = PLAYING, 3 = BUFFERING
          if (state !== 1 && state !== 3) {
            this.ytPlayer.playVideo();
          }
        } catch {
          // Ignore transient iframe errors
        }
      } else if (this.ytFailed) {
        this.startFallbackLute();
      }
    };
    window.addEventListener('pointerdown', handleUnlock, { passive: true });
    window.addEventListener('keydown', handleUnlock, { passive: true });
  }

  private ensureYouTubePlayer() {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    if (this.ytFailed || this.ytPlayer || this.ytLoading) return;

    this.ytLoading = true;

    const createPlayer = () => {
      if (this.ytPlayer || this.ytFailed || !window.YT?.Player) return;
      if (!this.ytContainer) {
        const container = document.createElement('div');
        container.id = 'cozy-yt-bgm-host';
        container.setAttribute('aria-hidden', 'true');
        container.style.position = 'fixed';
        container.style.left = '-9999px';
        container.style.top = '-9999px';
        container.style.width = '2px';
        container.style.height = '2px';
        container.style.opacity = '0';
        container.style.pointerEvents = 'none';
        const inner = document.createElement('div');
        inner.id = 'cozy-yt-bgm-player';
        container.appendChild(inner);
        document.body.appendChild(container);
        this.ytContainer = container;
      }

      const initialTrackIndex = this.currentTrackIndex;
      try {
        this.ytPlayer = new window.YT.Player('cozy-yt-bgm-player', {
          width: 2,
          height: 2,
          videoId: BGM_YOUTUBE_PLAYLIST[initialTrackIndex],
          playerVars: {
            autoplay: this.musicEnabled && !this.muted ? 1 : 0,
            controls: 0,
            disablekb: 1,
            fs: 0,
            modestbranding: 1,
            playsinline: 1,
            rel: 0,
            origin: window.location.origin,
          },
          events: {
            onReady: (e) => {
              this.ytReady = true;
              this.ytLoading = false;
              try {
                e.target.setVolume(BGM_DEFAULT_VOLUME);
                if (this.muted) {
                  e.target.mute();
                } else {
                  e.target.unMute();
                }
                const targetVideoId = BGM_YOUTUBE_PLAYLIST[this.currentTrackIndex];
                if (this.currentTrackIndex !== initialTrackIndex) {
                  if (this.musicEnabled && !this.muted) {
                    e.target.loadVideoById?.(targetVideoId);
                  } else {
                    e.target.cueVideoById?.(targetVideoId);
                  }
                } else if (this.musicEnabled && !this.muted) {
                  e.target.playVideo();
                }
              } catch {
                // Autoplay may wait until user gesture
              }
            },
            onStateChange: (e) => {
              // 0 === ENDED -> advance to the next track in playlist seamlessly
              if (e.data === 0 && this.musicEnabled && !this.muted) {
                this.advanceToNextTrack(true);
              }
            },
            onError: () => {
              this.failedTrackIndices.add(this.currentTrackIndex);
              const nextIdx = this.getNextPlayableTrackIndex(this.currentTrackIndex);
              if (nextIdx !== null && this.ytPlayer && this.ytReady) {
                this.currentTrackIndex = nextIdx;
                const nextVideoId = BGM_YOUTUBE_PLAYLIST[nextIdx];
                try {
                  if (this.musicEnabled && !this.muted) {
                    this.ytPlayer.loadVideoById?.(nextVideoId);
                  } else {
                    this.ytPlayer.cueVideoById?.(nextVideoId);
                  }
                  return;
                } catch {
                  // Fall through to lute fallback below
                }
              }
              this.ytFailed = true;
              this.ytLoading = false;
              if (this.musicEnabled && !this.muted) {
                this.startFallbackLute();
              }
            },
          },
        });
      } catch {
        this.ytFailed = true;
        this.ytLoading = false;
        if (this.musicEnabled && !this.muted) {
          this.startFallbackLute();
        }
      }
    };

    if (window.YT?.Player) {
      createPlayer();
      return;
    }

    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prevCallback?.();
      createPlayer();
    };

    if (!document.getElementById('yt-iframe-api-script')) {
      const script = document.createElement('script');
      script.id = 'yt-iframe-api-script';
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.onerror = () => {
        this.ytFailed = true;
        this.ytLoading = false;
        if (this.musicEnabled && !this.muted) {
          this.startFallbackLute();
        }
      };
      document.head.appendChild(script);
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.45;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.45, this.ctx.currentTime, 0.05);
    }
    if (this.ytReady && this.ytPlayer && !this.ytFailed) {
      try {
        if (muted) {
          this.ytPlayer.mute();
          this.ytPlayer.pauseVideo();
        } else {
          this.ytPlayer.unMute();
          this.ytPlayer.setVolume(BGM_DEFAULT_VOLUME);
          if (this.musicEnabled) {
            this.ytPlayer.playVideo();
          }
        }
      } catch {
        // Ignore
      }
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public isMusicEnabled(): boolean {
    return this.musicEnabled;
  }

  public setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    if (enabled) this.startMusic();
    else this.stopMusic();
  }

  private getNextPlayableTrackIndex(fromIndex: number): number | null {
    const total = BGM_YOUTUBE_PLAYLIST.length;
    for (let offset = 1; offset <= total; offset++) {
      const idx = (fromIndex + offset) % total;
      if (!this.failedTrackIndices.has(idx)) return idx;
    }
    return null;
  }

  private advanceToNextTrack(autoplay: boolean) {
    const nextIdx = this.getNextPlayableTrackIndex(this.currentTrackIndex);
    if (nextIdx === null) {
      this.ytFailed = true;
      this.ytLoading = false;
      if (this.musicEnabled && !this.muted) {
        this.startFallbackLute();
      }
      return;
    }
    this.currentTrackIndex = nextIdx;
    const nextVideoId = BGM_YOUTUBE_PLAYLIST[nextIdx];
    if (this.ytReady && this.ytPlayer && !this.ytFailed) {
      try {
        this.ytPlayer.setVolume(BGM_DEFAULT_VOLUME);
        if (autoplay) {
          this.ytPlayer.unMute();
          if (this.ytPlayer.loadVideoById) {
            this.ytPlayer.loadVideoById(nextVideoId);
          } else {
            this.ytPlayer.playVideo();
          }
        } else {
          this.ytPlayer.cueVideoById?.(nextVideoId);
        }
      } catch {
        // Ignore transient iframe errors
      }
    }
  }

  public getTrackInfo(): { current: number; total: number } {
    return {
      current: this.currentTrackIndex + 1,
      total: BGM_YOUTUBE_PLAYLIST.length,
    };
  }

  public nextTrack(): { current: number; total: number } {
    this.advanceToNextTrack(this.musicEnabled && !this.muted);
    return this.getTrackInfo();
  }

  public toggleMusic(): boolean {
    this.setMusicEnabled(!this.musicEnabled);
    return this.musicEnabled;
  }

  public startMusic() {
    this.bindAutoplayUnlock();
    if (!this.musicEnabled) return;
    if (!this.ytFailed) {
      this.ensureYouTubePlayer();
      if (this.ytReady && this.ytPlayer && !this.muted) {
        try {
          this.ytPlayer.unMute();
          this.ytPlayer.setVolume(BGM_DEFAULT_VOLUME);
          this.ytPlayer.playVideo();
        } catch {
          // Will play on next user gesture
        }
      }
      return;
    }
    this.startFallbackLute();
  }

  private startFallbackLute() {
    if (!this.musicEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || this.bgmTimer !== null) return;

    this.bgmTimer = window.setInterval(() => {
      if (this.muted || !this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
      const idx = this.step % this.melodyPattern.length;
      const freq = this.melodyPattern[idx];
      const bass = this.bassPattern[idx];
      if (freq > 0) this.playLutePluck(freq, 0.09, 1.15);
      if (bass > 0) this.playLutePluck(bass, 0.06, 1.8);
      this.step++;
    }, 460);
  }

  public stopMusic() {
    if (this.bgmTimer !== null) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    if (this.ytReady && this.ytPlayer && !this.ytFailed) {
      try {
        this.ytPlayer.pauseVideo();
      } catch {
        // Ignore
      }
    }
  }

  private playLutePluck(freq: number, volume: number, duration: number) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1600, now);
    filter.frequency.exponentialRampToValueAtTime(380, now + duration);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    osc.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + duration + 0.05);
    osc2.stop(now + duration + 0.05);
  }

  public playForage() {
    const ctx = this.ensureContext();
    if (!ctx || this.muted || !this.masterGain) return;
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((n, i) => {
      setTimeout(() => this.playLutePluck(n, 0.14, 0.45), i * 65);
    });
  }

  public playBubble() {
    const ctx = this.ensureContext();
    if (!ctx || this.muted || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const base = 280 + Math.random() * 140;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.9, now + 0.12);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  public playBrewSuccess(masterwork = false) {
    const ctx = this.ensureContext();
    if (!ctx || this.muted || !this.masterGain) return;
    const notes = masterwork
      ? [440, 554.37, 659.25, 880, 1108.73]
      : [392, 493.88, 587.33, 783.99];
    notes.forEach((n, i) => {
      setTimeout(() => this.playLutePluck(n, 0.16, 0.85), i * 85);
    });
  }

  public playCoin() {
    const ctx = this.ensureContext();
    if (!ctx || this.muted || !this.masterGain) return;
    setTimeout(() => this.playLutePluck(987.77, 0.15, 0.35), 0);
    setTimeout(() => this.playLutePluck(1318.51, 0.16, 0.55), 85);
  }

  public playTalk() {
    const ctx = this.ensureContext();
    if (!ctx || this.muted || !this.masterGain) return;
    this.playLutePluck(380 + Math.random() * 90, 0.08, 0.18);
  }

  public playStep() {
    const ctx = this.ensureContext();
    if (!ctx || this.muted || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(115 + Math.random() * 25, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.06);
    gain.gain.setValueAtTime(0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.07);
  }
}

export const soundEngine = new CozyAudioEngine();
