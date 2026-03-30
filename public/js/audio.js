// Audio Recording Module - Supports both Browser and WeChat
const AudioRecorder = {
  // Browser recording
  mediaRecorder: null,
  audioChunks: [],
  audioBlob: null,
  audioUrl: null,
  audioContext: null,
  analyser: null,

  // WeChat recording
  wechatLocalId: null,
  wechatServerId: null,

  // State
  isRecording: false,
  isPaused: false,
  isPlaying: false,
  isUsingWeChat: false,
  startTime: 0,
  duration: 0,

  elements: {
    recordBtn: null,
    micIcon: null,
    stopIcon: null,
    status: null,
    timeDisplay: null,
    waveformCanvas: null,
    playbackControls: null,
    playBtn: null,
    progressBar: null,
    progressFill: null,
    progressTime: null,
    analysisCard: null,
    fluencyScore: null,
    pronunciationScore: null,
    vocabularyScore: null,
    grammarScore: null
  },

  init() {
    this.elements.recordBtn = document.getElementById('record-btn');
    this.elements.micIcon = document.querySelector('.mic-icon');
    this.elements.stopIcon = document.querySelector('.stop-icon');
    this.elements.status = document.getElementById('recording-status');
    this.elements.timeDisplay = document.querySelector('.time-display');
    this.elements.waveformCanvas = document.getElementById('waveform-canvas');
    this.elements.playbackControls = document.getElementById('playback-controls');
    this.elements.playBtn = document.getElementById('play-btn');
    this.elements.progressBar = document.getElementById('progress-bar');
    this.elements.progressFill = document.getElementById('progress-fill');
    this.elements.progressTime = document.getElementById('progress-time');
    this.elements.analysisCard = document.getElementById('analysis-card');
    this.elements.fluencyScore = document.getElementById('fluency-score');
    this.elements.pronunciationScore = document.getElementById('pronunciation-score');
    this.elements.vocabularyScore = document.getElementById('vocabulary-score');
    this.elements.grammarScore = document.getElementById('grammar-score');

    this.elements.recordBtn?.addEventListener('click', () => this.toggleRecording());
    this.elements.playBtn?.addEventListener('click', () => this.togglePlayback());

    // File upload handler
    const audioUpload = document.getElementById('audio-upload');
    audioUpload?.addEventListener('change', (e) => {
      this.handleFileUpload(e.target.files[0]);
    });

    this.setupCanvas();
    this.setupAudioContext();

    // Update status based on environment
    this.updateStatus();
  },

  handleFileUpload(file) {
    if (!file) return;

    this.audioBlob = file;
    this.audioUrl = URL.createObjectURL(file);
    this.duration = 0; // Will be set when audio loads

    // Update UI
    const placeholder = document.getElementById('waveform-placeholder');
    placeholder?.classList.add('hidden');

    if (this.elements.status) {
      this.elements.status.textContent = `已上传: ${file.name}`;
      this.elements.status.style.color = '#34C759';
    }

    // Show playback controls
    this.showPlaybackControls();

    // Show analysis (mock)
    this.showAnalysis();

    // Set up audio duration when loaded
    const audio = new Audio(this.audioUrl);
    audio.addEventListener('loadedmetadata', () => {
      this.duration = audio.duration;
      if (this.elements.progressTime) {
        this.elements.progressTime.textContent = `0:00 / ${this.formatTime(this.duration)}`;
      }
    });
  },

  updateStatus() {
    this.isUsingWeChat = typeof wx !== 'undefined' && typeof wx.config !== 'undefined';
    if (this.elements.status) {
      if (this.isUsingWeChat) {
        this.elements.status.textContent = '微信环境 - 点击麦克风开始录音';
      } else {
        this.elements.status.textContent = '点击麦克风开始录音';
      }
    }
  },

  setupCanvas() {
    const canvas = this.elements.waveformCanvas;
    if (!canvas) return;

    const container = canvas.parentElement;
    canvas.width = container.offsetWidth;
    canvas.height = container.offsetHeight;
    this.drawPlaceholder();
  },

  setupAudioContext() {
    try {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 256;
    } catch (e) {
      console.log('Web Audio API not supported');
    }
  },

  drawPlaceholder() {
    const canvas = this.elements.waveformCanvas;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);

    ctx.fillStyle = '#d1d1d6';
    const barCount = 40;
    const barWidth = 3;
    const gap = (width - barCount * barWidth) / (barCount + 1);

    for (let i = 0; i < barCount; i++) {
      const x = gap + i * (barWidth + gap);
      const barHeight = 20 + Math.random() * 30;
      const y = (height - barHeight) / 2;
      ctx.fillRect(x, y, barWidth, barHeight);
    }
  },

  async toggleRecording() {
    if (!this.isRecording) {
      await this.startRecording();
    } else {
      await this.stopRecording();
    }
  },

  async startRecording() {
    if (this.isUsingWeChat) {
      await this.startWeChatRecording();
    } else {
      await this.startBrowserRecording();
    }
  },

  async stopRecording() {
    if (this.isUsingWeChat) {
      await this.stopWeChatRecording();
    } else {
      this.stopBrowserRecording();
    }
  },

  // WeChat Recording
  async startWeChatRecording() {
    try {
      await WeChat.startRecord();
      this.isRecording = true;
      this.startTime = Date.now();

      this.elements.micIcon?.classList.add('hidden');
      this.elements.stopIcon?.classList.remove('hidden');
      this.elements.recordBtn?.classList.add('recording');
      if (this.elements.status) {
        this.elements.status.textContent = '录音中...';
        this.elements.status.style.color = '#FF3B30';
      }

      // Listen for record end (max 60 seconds)
      WeChat.onVoiceRecordEnd((localId) => {
        this.wechatLocalId = localId;
        this.stopRecording();
      });

      // Start timer display
      this.startTimer();

    } catch (error) {
      console.error('WeChat record error:', error);
      if (this.elements.status) {
        this.elements.status.textContent = '录音失败: ' + error.message;
        this.elements.status.style.color = '#FF3B30';
      }
    }
  },

  async stopWeChatRecording() {
    try {
      this.wechatLocalId = await WeChat.stopRecord();
      this.duration = (Date.now() - this.startTime) / 1000;
      this.isRecording = false;

      this.elements.micIcon?.classList.remove('hidden');
      this.elements.stopIcon?.classList.add('hidden');
      this.elements.recordBtn?.classList.remove('recording');
      if (this.elements.status) {
        this.elements.status.textContent = '录音完成';
        this.elements.status.style.color = '#34C759';
      }

      // Show playback controls
      this.showPlaybackControls();

      // Show analysis (mock)
      this.showAnalysis();

    } catch (error) {
      console.error('WeChat stop record error:', error);
    }
  },

  // Browser Recording
  async startBrowserRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      this.mediaRecorder = new MediaRecorder(stream);
      this.audioChunks = [];

      this.mediaRecorder.ondataavailable = (e) => {
        this.audioChunks.push(e.data);
      };

      this.mediaRecorder.onstop = () => {
        this.audioBlob = new Blob(this.audioChunks, { type: 'audio/webm' });
        this.audioUrl = URL.createObjectURL(this.audioBlob);
        this.duration = (Date.now() - this.startTime) / 1000;

        this.showPlaybackControls();
        this.showAnalysis();
        stream.getTracks().forEach(track => track.stop());
      };

      if (this.audioContext && this.analyser) {
        const source = this.audioContext.createMediaStreamSource(stream);
        source.connect(this.analyser);
        this.visualize();
      }

      this.mediaRecorder.start();
      this.isRecording = true;
      this.startTime = Date.now();

      this.elements.micIcon?.classList.add('hidden');
      this.elements.stopIcon?.classList.remove('hidden');
      this.elements.recordBtn?.classList.add('recording');
      if (this.elements.status) {
        this.elements.status.textContent = '录音中...';
        this.elements.status.style.color = '#FF3B30';
      }

      this.startTimer();

    } catch (error) {
      console.error('Browser record error:', error);
      if (this.elements.status) {
        this.elements.status.textContent = '请允许麦克风权限';
        this.elements.status.style.color = '#FF3B30';
      }
    }
  },

  stopBrowserRecording() {
    if (this.mediaRecorder && this.isRecording) {
      this.mediaRecorder.stop();
      this.isRecording = false;

      this.elements.micIcon?.classList.remove('hidden');
      this.elements.stopIcon?.classList.add('hidden');
      this.elements.recordBtn?.classList.remove('recording');
      if (this.elements.status) {
        this.elements.status.textContent = '录音完成';
        this.elements.status.style.color = '#34C759';
      }
    }
  },

  startTimer() {
    const updateTime = () => {
      if (!this.isRecording) return;

      const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
      const minutes = Math.floor(elapsed / 60);
      const seconds = elapsed % 60;

      if (this.elements.timeDisplay) {
        this.elements.timeDisplay.textContent =
          `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
      }

      requestAnimationFrame(updateTime);
    };

    updateTime();
  },

  visualize() {
    if (!this.analyser || this.isUsingWeChat) return;

    const canvas = this.elements.waveformCanvas;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    const bufferLength = this.analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      if (!this.isRecording) return;

      requestAnimationFrame(draw);

      this.analyser.getByteFrequencyData(dataArray);

      ctx.clearRect(0, 0, width, height);

      const barCount = 60;
      const step = Math.floor(bufferLength / barCount);
      const barWidth = 3;
      const gap = 2;
      const totalWidth = barCount * (barWidth + gap);
      const startX = (width - totalWidth) / 2;

      ctx.fillStyle = '#FF3B30';

      for (let i = 0; i < barCount; i++) {
        const dataIndex = i * step;
        const value = dataArray[dataIndex] || 0;
        const barHeight = (value / 255) * height * 0.8;

        const x = startX + i * (barWidth + gap);
        const y = (height - barHeight) / 2;

        ctx.fillRect(x, y, barWidth, Math.max(4, barHeight));
      }
    };

    draw();
  },

  showPlaybackControls() {
    this.elements.playbackControls?.classList.remove('hidden');
    if (this.elements.progressTime) {
      this.elements.progressTime.textContent = `0:00 / ${this.formatTime(this.duration)}`;
    }
  },

  async togglePlayback() {
    if (this.isUsingWeChat) {
      await this.toggleWeChatPlayback();
    } else {
      this.toggleBrowserPlayback();
    }
  },

  async toggleWeChatPlayback() {
    if (!this.isPlaying && this.wechatLocalId) {
      try {
        await WeChat.playVoice(this.wechatLocalId);
        this.isPlaying = true;
        this.updatePlayButton(true);
      } catch (e) {
        console.error('Play error:', e);
      }
    } else if (this.isPlaying) {
      try {
        await WeChat.stopVoice(this.wechatLocalId);
        this.isPlaying = false;
        this.updatePlayButton(false);
      } catch (e) {
        console.error('Stop error:', e);
      }
    }
  },

  toggleBrowserPlayback() {
    if (!this.audioUrl) return;

    if (!this.isPlaying) {
      this.play();
    } else {
      this.pause();
    }
  },

  play() {
    if (this.isUsingWeChat) {
      this.toggleWeChatPlayback();
      return;
    }

    if (!this.audioUrl) return;

    this.audio = new Audio(this.audioUrl);
    this.audio.play();
    this.isPlaying = true;
    this.updatePlayButton(true);

    this.audio.ontimeupdate = () => {
      if (!this.audio) return;
      const progress = (this.audio.currentTime / this.audio.duration) * 100;
      if (this.elements.progressFill) {
        this.elements.progressFill.style.width = `${progress}%`;
      }
      if (this.elements.progressTime) {
        this.elements.progressTime.textContent =
          `${this.formatTime(this.audio.currentTime)} / ${this.formatTime(this.audio.duration)}`;
      }
    };

    this.audio.onended = () => {
      this.isPlaying = false;
      this.updatePlayButton(false);
      if (this.elements.progressFill) {
        this.elements.progressFill.style.width = '0%';
      }
    };
  },

  pause() {
    if (this.isUsingWeChat) {
      this.toggleWeChatPlayback();
      return;
    }

    if (this.audio) {
      this.audio.pause();
      this.isPlaying = false;
      this.updatePlayButton(false);
    }
  },

  updatePlayButton(playing) {
    const playIcon = this.elements.playBtn?.querySelector('.play-icon');
    const pauseIcon = this.elements.playBtn?.querySelector('.pause-icon');
    if (playing) {
      playIcon?.classList.add('hidden');
      pauseIcon?.classList.remove('hidden');
    } else {
      playIcon?.classList.remove('hidden');
      pauseIcon?.classList.add('hidden');
    }
  },

  formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  },

  showAnalysis() {
    this.elements.analysisCard?.classList.remove('hidden');

    const scores = {
      fluency: 68 + Math.floor(Math.random() * 20),
      pronunciation: 65 + Math.floor(Math.random() * 20),
      vocabulary: 70 + Math.floor(Math.random() * 18),
      grammar: 66 + Math.floor(Math.random() * 22)
    };

    const setScore = (element, score) => {
      if (element) {
        element.querySelector('.score').textContent = score;
        const hue = score > 80 ? '145' : score > 60 ? '45' : '0';
        element.style.background = `linear-gradient(135deg, hsl(${hue}, 70%, 50%), hsl(${hue}, 70%, 40%))`;
      }
    };

    setScore(this.elements.fluencyScore, scores.fluency);
    setScore(this.elements.pronunciationScore, scores.pronunciation);
    setScore(this.elements.vocabularyScore, scores.vocabulary);
    setScore(this.elements.grammarScore, scores.grammar);
  },

  reset() {
    this.isRecording = false;
    this.isPlaying = false;
    this.audioChunks = [];
    this.audioBlob = null;
    this.audioUrl = null;
    this.wechatLocalId = null;
    this.wechatServerId = null;
    this.duration = 0;

    if (this.audio) {
      this.audio.pause();
      this.audio = null;
    }

    this.elements.micIcon?.classList.remove('hidden');
    this.elements.stopIcon?.classList.add('hidden');
    this.elements.recordBtn?.classList.remove('recording');

    this.updateStatus();

    if (this.elements.timeDisplay) {
      this.elements.timeDisplay.textContent = '00:00';
    }

    this.elements.playbackControls?.classList.add('hidden');
    this.elements.analysisCard?.classList.add('hidden');

    if (this.elements.progressFill) {
      this.elements.progressFill.style.width = '0%';
    }

    this.drawPlaceholder();
  }
};

window.AudioRecorder = AudioRecorder;
