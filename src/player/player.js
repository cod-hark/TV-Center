import StorageService from '../services/storage.js';

// Global Player — single <video> instance with resume support
// Handles playback, controls, and persistence

export class Player {
  constructor(containerRoot) {
    this.container = containerRoot;
    this.video = null;
    this.isPlaying = false;
    this.currentItem = null;
    this.ui = null;
    this._init();
  }

  _init() {
    // Create player overlay structure
    this.overlay = document.createElement('div');
    this.overlay.className = 'player-overlay hidden';
    this.overlay.id = 'player-overlay';

    this.videoContainer = document.createElement('div');
    this.videoContainer.className = 'player-video-container';

    // Create video element
    this.video = document.createElement('video');
    this.video.className = 'player-video';
    this.video.controls = false;
    this.video.crossOrigin = 'anonymous';

    // Create controls UI
    this.controls = this._createControls();

    this.videoContainer.appendChild(this.video);
    this.overlay.appendChild(this.videoContainer);
    this.overlay.appendChild(this.controls);

    // Attach to root
    if (this.container) {
      this.container.appendChild(this.overlay);
    }

    // Event listeners
    this.video.addEventListener('timeupdate', () => this._onTimeUpdate());
    this.video.addEventListener('play', () => { this.isPlaying = true; });
    this.video.addEventListener('pause', () => { this.isPlaying = false; });
    this.video.addEventListener('ended', () => { this._onEnded(); });

    // Keyboard control
    document.addEventListener('keydown', (e) => this._handleKey(e));
  }

  _createControls() {
    const controls = document.createElement('div');
    controls.className = 'player-controls';

    // Progress bar
    const progressContainer = document.createElement('div');
    progressContainer.className = 'progress-container';

    this.progressBar = document.createElement('div');
    this.progressBar.className = 'progress-bar';

    const progressFilled = document.createElement('div');
    progressFilled.className = 'progress-filled';
    this.progressFilled = progressFilled;

    this.progressBar.appendChild(progressFilled);
    progressContainer.appendChild(this.progressBar);

    // Button controls
    const btnContainer = document.createElement('div');
    btnContainer.className = 'btn-container';

    this.btnPlay = this._createBtn('▶ Play', () => this._togglePlay());
    this.btnPause = this._createBtn('⏸ Pause', () => this._togglePlay());
    this.btnPause.style.display = 'none';

    const btnRewind = this._createBtn('⏪ -10s', () => this._seek(-10));
    const btnForward = this._createBtn('⏩ +10s', () => this._seek(10));
    const btnClose = this._createBtn('✕ Cerrar', () => this.close());

    // Time display
    const timeDisplay = document.createElement('span');
    timeDisplay.className = 'time-display';
    this.timeDisplay = timeDisplay;

    btnContainer.appendChild(this.btnPlay);
    btnContainer.appendChild(this.btnPause);
    btnContainer.appendChild(btnRewind);
    btnContainer.appendChild(btnForward);
    btnContainer.appendChild(timeDisplay);
    btnContainer.appendChild(btnClose);

    controls.appendChild(progressContainer);
    controls.appendChild(btnContainer);

    return controls;
  }

  _createBtn(text, onClick) {
    const btn = document.createElement('button');
    btn.className = 'control-btn';
    btn.textContent = text;
    btn.addEventListener('click', onClick);
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        onClick();
        e.preventDefault();
      }
    });
    return btn;
  }

  open(item) {
    if (!item || !item.url) return;

    this.currentItem = item;
    this.video.src = item.url;

    // Check if there's a resume point
    const resumePoint = StorageService.getResumePoint(item.id);
    if (resumePoint && resumePoint.time > 0) {
      const lastWatch = new Date(resumePoint.lastWatch);
      const daysDiff = Math.floor((Date.now() - lastWatch) / (1000 * 60 * 60 * 24));
      // Only resume if content watched within last 30 days
      if (daysDiff < 30) {
        this.video.currentTime = resumePoint.time;
      }
    }

    // Show overlay
    this.overlay.classList.remove('hidden');
    this.btnPlay.style.display = 'none';
    this.btnPause.style.display = 'inline-block';

    // Auto-play
    this.video.play();
    this.isPlaying = true;

    // Set focus to play button for remote control
    setTimeout(() => {
      if (this.btnPause) this.btnPause.focus();
    }, 100);
  }

  close() {
    if (this.currentItem) {
      // Save resume point
      StorageService.setResumePoint(this.currentItem.id, {
        time: this.video.currentTime,
        duration: this.video.duration,
      });
    }

    this.video.pause();
    this.video.src = '';
    this.currentItem = null;
    this.isPlaying = false;

    // Hide overlay
    this.overlay.classList.add('hidden');
    this.btnPlay.style.display = 'inline-block';
    this.btnPause.style.display = 'none';
  }

  isOpen() {
    return !this.overlay.classList.contains('hidden');
  }

  _togglePlay() {
    if (this.video.paused) {
      this.video.play();
    } else {
      this.video.pause();
    }
  }

  _seek(seconds) {
    this.video.currentTime = Math.max(0, Math.min(
      this.video.duration,
      this.video.currentTime + seconds
    ));
  }

  _onTimeUpdate() {
    // Update progress bar
    const percent = (this.video.currentTime / this.video.duration) * 100 || 0;
    this.progressFilled.style.width = percent + '%';

    // Update time display
    const current = this._formatTime(this.video.currentTime);
    const total = this._formatTime(this.video.duration);
    this.timeDisplay.textContent = `${current} / ${total}`;

    // Auto-save resume point every 5 seconds
    if (Math.floor(this.video.currentTime) % 5 === 0 && this.currentItem) {
      StorageService.setResumePoint(this.currentItem.id, {
        time: this.video.currentTime,
        duration: this.video.duration,
      });
    }
  }

  _formatTime(seconds) {
    if (!seconds || isNaN(seconds)) return '0:00';
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    if (h > 0) {
      return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }
    return `${m}:${s.toString().padStart(2, '0')}`;
  }

  _onEnded() {
    // Content finished — remove resume point
    if (this.currentItem) {
      StorageService.setResumePoint(this.currentItem.id, { time: 0, duration: 0 });
    }
    this.close();
  }

  _handleKey(e) {
    if (!this.isOpen()) return;

    switch (e.key) {
      case ' ':
        this._togglePlay();
        e.preventDefault();
        break;
      case 'ArrowRight':
        this._seek(10);
        e.preventDefault();
        break;
      case 'ArrowLeft':
        this._seek(-10);
        e.preventDefault();
        break;
      case 'Escape':
      case 'Backspace':
        this.close();
        e.preventDefault();
        break;
    }
  }
}

export default Player;
