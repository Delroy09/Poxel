// Pomodoro Timer Configuration
const WORK_TIME = 25 * 60; // 25 minutes in seconds
const BREAK_TIME = 5 * 60; // 5 minutes in seconds

// Timer State
let timeLeft = WORK_TIME;
let isRunning = false;
let isWorkSession = true;
let timerInterval = null;
let completedSessions = 0;

// DOM Elements
const minutesDisplay = document.getElementById('minutes');
const secondsDisplay = document.getElementById('seconds');
const startBtn = document.getElementById('start-btn');
const pauseBtn = document.getElementById('pause-btn');
const resetBtn = document.getElementById('reset-btn');
const sessionType = document.getElementById('session-type');
const sessionCountDisplay = document.getElementById('completed-sessions');
const timerDisplayElement = document.querySelector('.timer-display');
const plantElement = document.getElementById('plant');
const themeToggle = document.getElementById('theme-toggle');

// Plant elements for progressive growth
const stemElement = plantElement.querySelector('.stem');
const leafLeft = plantElement.querySelector('.leaf-left');
const leafRight = plantElement.querySelector('.leaf-right');
const flower = plantElement.querySelector('.flower');
const flowerCenter = plantElement.querySelector('.flower-center');

// Initialize
loadTheme();
loadProgress();
updateDisplay();
updateSessionType();
updatePlantGrowth();
pauseBtn.disabled = true;

// Event Listeners
startBtn.addEventListener('click', startTimer);
pauseBtn.addEventListener('click', pauseTimer);
resetBtn.addEventListener('click', resetTimer);
themeToggle.addEventListener('click', toggleTheme);

// Theme Functions
function loadTheme() {
    const savedTheme = localStorage.getItem('poxel-theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('poxel-theme', newTheme);
}

// Progress Functions
function loadProgress() {
    const saved = localStorage.getItem('poxel-sessions');
    if (saved) {
        completedSessions = parseInt(saved, 10);
        sessionCountDisplay.textContent = completedSessions;
    }
}

function saveProgress() {
    localStorage.setItem('poxel-sessions', completedSessions.toString());
}

// Timer Functions
function startTimer() {
    if (!isRunning) {
        isRunning = true;
        startBtn.disabled = true;
        pauseBtn.disabled = false;
        
        timerInterval = setInterval(() => {
            timeLeft--;
            updateDisplay();
            updatePlantGrowth(); // Update plant every second
            
            if (timeLeft <= 0) {
                playNotification();
                completeSession();
                switchSession();
            }
        }, 1000);
    }
}

function pauseTimer() {
    if (isRunning) {
        isRunning = false;
        startBtn.disabled = false;
        pauseBtn.disabled = true;
        clearInterval(timerInterval);
    }
}

function resetTimer() {
    pauseTimer();
    isWorkSession = true;
    timeLeft = WORK_TIME;
    updateDisplay();
    updateSessionType();
    updatePlantGrowth();
}

function completeSession() {
    if (isWorkSession) {
        completedSessions++;
        sessionCountDisplay.textContent = completedSessions;
        saveProgress();
    }
}

function switchSession() {
    isWorkSession = !isWorkSession;
    timeLeft = isWorkSession ? WORK_TIME : BREAK_TIME;
    updateSessionType();
}

function updateDisplay() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    
    minutesDisplay.textContent = String(minutes).padStart(2, '0');
    secondsDisplay.textContent = String(seconds).padStart(2, '0');
    
    // Update page title
    document.title = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')} - Poxel Timer`;
}

function updateSessionType() {
    sessionType.textContent = isWorkSession ? 'WORK SESSION' : 'BREAK TIME';
    
    if (isWorkSession) {
        timerDisplayElement.classList.remove('break-mode');
    } else {
        timerDisplayElement.classList.add('break-mode');
    }
}

function updatePlantGrowth() {
    // Only grow during work sessions
    if (!isWorkSession) {
        return;
    }
    
    // Calculate progress in current session (0 to 1)
    const elapsedTime = WORK_TIME - timeLeft;
    const progress = elapsedTime / WORK_TIME;
    
    // Calculate total progress including completed sessions
    const totalProgress = (completedSessions + progress) / 10; // Normalize to 0-1 over 10 sessions
    const clampedProgress = Math.min(totalProgress, 1);
    
    // Progressive stem growth (0-70px)
    const stemHeight = clampedProgress * 70;
    stemElement.style.height = `${stemHeight}px`;
    
    // First leaf appears at 20% progress
    if (clampedProgress >= 0.2) {
        const leafOpacity = Math.min((clampedProgress - 0.2) / 0.1, 1);
        leafLeft.style.opacity = leafOpacity;
    } else {
        leafLeft.style.opacity = 0;
    }
    
    // Second leaf appears at 40% progress
    if (clampedProgress >= 0.4) {
        const leafOpacity = Math.min((clampedProgress - 0.4) / 0.1, 1);
        leafRight.style.opacity = leafOpacity;
    } else {
        leafRight.style.opacity = 0;
    }
    
    // Flower appears at 70% progress
    if (clampedProgress >= 0.7) {
        const flowerOpacity = Math.min((clampedProgress - 0.7) / 0.15, 1);
        flower.style.opacity = flowerOpacity;
        flowerCenter.style.opacity = flowerOpacity;
    } else {
        flower.style.opacity = 0;
        flowerCenter.style.opacity = 0;
    }
}

function playNotification() {
    // Simple audio notification using Web Audio API
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 800;
        oscillator.type = 'square'; // Pixelated sound!
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.5);
    } catch (error) {
        console.log('Audio notification not available');
    }
}
