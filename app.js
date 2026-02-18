class FocusTimer {
    constructor() {
        this.minutes = 25;
        this.seconds = 0;
        this.totalSeconds = this.minutes * 60;
        this.remainingSeconds = this.totalSeconds;
        this.interval = null;
        this.isRunning = false;
        
        this.initElements();
        this.initEventListeners();
        this.updateDisplay();
    }
    
    initElements() {
        this.minutesEl = document.getElementById('minutes');
        this.secondsEl = document.getElementById('seconds');
        this.startBtn = document.getElementById('startBtn');
        this.pauseBtn = document.getElementById('pauseBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.progressEl = document.getElementById('progress');
        this.timerDisplay = document.querySelector('.timer-display');
        this.presets = document.querySelectorAll('.preset');
    }
    
    initEventListeners() {
        this.startBtn.addEventListener('click', () => this.start());
        this.pauseBtn.addEventListener('click', () => this.pause());
        this.resetBtn.addEventListener('click', () => this.reset());
        
        this.presets.forEach(preset => {
            preset.addEventListener('click', (e) => {
                const mins = parseInt(e.target.dataset.time);
                this.setTime(mins);
                this.updateActivePreset(e.target);
            });
        });
        
        // Set initial active preset
        this.updateActivePreset(this.presets[0]);
    }
    
    updateActivePreset(activeBtn) {
        this.presets.forEach(btn => btn.classList.remove('active'));
        activeBtn.classList.add('active');
    }
    
    setTime(minutes) {
        this.pause();
        this.minutes = minutes;
        this.seconds = 0;
        this.totalSeconds = minutes * 60;
        this.remainingSeconds = this.totalSeconds;
        this.updateDisplay();
        this.updateProgress();
        this.timerDisplay.classList.remove('complete');
    }
    
    start() {
        if (!this.isRunning) {
            this.isRunning = true;
            this.startBtn.classList.add('hidden');
            this.pauseBtn.classList.remove('hidden');
            this.timerDisplay.classList.add('running');
            
            this.interval = setInterval(() => this.tick(), 1000);
        }
    }
    
    pause() {
        this.isRunning = false;
        this.startBtn.classList.remove('hidden');
        this.pauseBtn.classList.add('hidden');
        this.timerDisplay.classList.remove('running');
        clearInterval(this.interval);
    }
    
    reset() {
        this.pause();
        this.remainingSeconds = this.totalSeconds;
        this.minutes = Math.floor(this.remainingSeconds / 60);
        this.seconds = this.remainingSeconds % 60;
        this.updateDisplay();
        this.updateProgress();
        this.timerDisplay.classList.remove('complete');
    }
    
    tick() {
        if (this.remainingSeconds > 0) {
            this.remainingSeconds--;
            this.minutes = Math.floor(this.remainingSeconds / 60);
            this.seconds = this.remainingSeconds % 60;
            this.updateDisplay();
            this.updateProgress();
        } else {
            this.complete();
        }
    }
    
    updateDisplay() {
        this.minutesEl.textContent = String(this.minutes).padStart(2, '0');
        this.secondsEl.textContent = String(this.seconds).padStart(2, '0');
        document.title = `${this.minutesEl.textContent}:${this.secondsEl.textContent} - Focus Timer`;
    }
    
    updateProgress() {
        const circumference = 2 * Math.PI * 54; // r = 54
        const progress = this.remainingSeconds / this.totalSeconds;
        const offset = circumference - (progress * circumference);
        this.progressEl.style.strokeDashoffset = offset;
    }
    
    complete() {
        this.pause();
        this.timerDisplay.classList.add('complete');
        
        // Simple beep using Web Audio API
        this.playBeep();
        
        // Visual notification
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('Focus Timer', { body: 'Time is up! Great work!' });
        }
    }
    
    playBeep() {
        try {
            const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioCtx.destination);
            
            oscillator.frequency.value = 800;
            oscillator.type = 'sine';
            
            gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);
            
            oscillator.start(audioCtx.currentTime);
            oscillator.stop(audioCtx.currentTime + 0.5);
        } catch (e) {
            console.log('Audio not supported');
        }
    }
}

// Request notification permission
if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission();
}

// Initialize timer
const timer = new FocusTimer();
