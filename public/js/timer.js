// Timer Module for Part 2 (120 seconds)
const Timer = {
  duration: 120, // 2 minutes
  timeRemaining: 120,
  isRunning: false,
  interval: null,
  startTime: null,
  pausedTime: 0,

  elements: {
    container: null,
    progress: null,
    timeDisplay: null,
    startBtn: null,
    pauseBtn: null,
    resetBtn: null
  },

  init() {
    this.elements.container = document.getElementById('timer-container');
    this.elements.progress = document.getElementById('timer-progress');
    this.elements.timeDisplay = document.getElementById('timer-time');
    this.elements.startBtn = document.getElementById('timer-start');
    this.elements.pauseBtn = document.getElementById('timer-pause');
    this.elements.resetBtn = document.getElementById('timer-reset');

    this.elements.startBtn?.addEventListener('click', () => this.start());
    this.elements.pauseBtn?.addEventListener('click', () => this.pause());
    this.elements.resetBtn?.addEventListener('click', () => this.reset());

    this.updateDisplay();
  },

  show() {
    this.elements.container?.classList.remove('hidden');
    this.reset();
  },

  hide() {
    this.elements.container?.classList.add('hidden');
    this.reset();
  },

  start() {
    if (this.isRunning) return;

    this.isRunning = true;
    this.startTime = Date.now() - (this.pausedTime * 1000);

    this.interval = setInterval(() => this.tick(), 100);

    this.elements.startBtn?.classList.add('hidden');
    this.elements.pauseBtn?.classList.remove('hidden');
    this.elements.resetBtn?.classList.remove('hidden');
  },

  pause() {
    if (!this.isRunning) return;

    this.isRunning = false;
    clearInterval(this.interval);

    this.pausedTime = Math.floor((Date.now() - this.startTime) / 1000);

    this.elements.startBtn?.classList.remove('hidden');
    this.elements.pauseBtn?.classList.add('hidden');
  },

  reset() {
    this.isRunning = false;
    this.timeRemaining = this.duration;
    this.pausedTime = 0;
    clearInterval(this.interval);

    this.updateDisplay();

    this.elements.startBtn?.classList.remove('hidden');
    this.elements.pauseBtn?.classList.add('hidden');
    this.elements.resetBtn?.classList.add('hidden');
  },

  tick() {
    const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
    this.timeRemaining = Math.max(0, this.duration - elapsed);

    this.updateDisplay();

    if (this.timeRemaining <= 0) {
      this.complete();
    }
  },

  updateDisplay() {
    const minutes = Math.floor(this.timeRemaining / 60);
    const seconds = this.timeRemaining % 60;
    const timeString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

    if (this.elements.timeDisplay) {
      this.elements.timeDisplay.textContent = timeString;
    }

    // Update progress ring
    const circumference = 2 * Math.PI * 54; // r = 54
    const progress = this.elements.progress;
    if (progress) {
      const offset = circumference * (1 - this.timeRemaining / this.duration);
      progress.style.strokeDashoffset = offset;

      // Change color based on time remaining
      progress.classList.remove('warning', 'danger');
      if (this.timeRemaining <= 30) {
        progress.classList.add('danger');
      } else if (this.timeRemaining <= 60) {
        progress.classList.add('warning');
      }
    }
  },

  complete() {
    this.isRunning = false;
    clearInterval(this.interval);

    // Show completion message
    if (this.elements.timeDisplay) {
      this.elements.timeDisplay.textContent = '时间到!';
      this.elements.timeDisplay.style.color = '#FF3B30';
    }

    // Play completion sound (optional)
    this.playCompletionSound();

    this.elements.startBtn?.classList.add('hidden');
    this.elements.pauseBtn?.classList.add('hidden');
    this.elements.resetBtn?.classList.remove('hidden');
  },

  playCompletionSound() {
    // Create a simple beep using Web Audio API
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.value = 800;
      oscillator.type = 'sine';
      gainNode.gain.value = 0.3;

      oscillator.start();

      setTimeout(() => {
        oscillator.stop();
        audioContext.close();
      }, 200);
    } catch (e) {
      console.log('Could not play completion sound');
    }
  }
};

// Export for use in app.js
window.Timer = Timer;
