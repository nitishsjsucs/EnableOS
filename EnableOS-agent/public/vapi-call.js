// Get config from URL params
const urlParams = new URLSearchParams(window.location.search);
const publicKey = urlParams.get('publicKey') || '08f09859-bab1-4e9e-93c6-2462a43a5be8';
const assistantId = urlParams.get('assistantId') || 'd55207b7-26b4-44e1-9b44-331c0bafd120';

// UI elements
const statusDotEl = document.getElementById('statusDot');
const statusTextEl = document.getElementById('statusText');
const transcriptContainerEl = document.getElementById('transcriptContainer');
const emptyStateEl = document.getElementById('emptyState');
const muteBtnEl = document.getElementById('muteBtn');
const muteBtnTextEl = document.getElementById('muteBtnText');
const endBtnEl = document.getElementById('endBtn');
const errorEl = document.getElementById('error');

let vapi = null;
let isMuted = false;
let transcripts = [];

// Initialize Vapi
function initVapi() {
  try {
    vapi = new Vapi(publicKey);
    console.log('Vapi initialized');
  } catch (error) {
    showError('Failed to initialize Vapi: ' + error.message);
    return;
  }

  // Event handlers
  vapi.on('call-start', () => {
    console.log('Call started');
    statusTextEl.textContent = 'Listening';
    statusDotEl.classList.remove('connecting');
    if (emptyStateEl) emptyStateEl.style.display = 'none';
  });

  vapi.on('call-end', () => {
    console.log('Call ended');
    statusTextEl.textContent = 'Call Ended';
    
    // Close window after 2 seconds
    setTimeout(() => {
      window.close();
    }, 2000);
  });

  vapi.on('speech-start', () => {
    console.log('Assistant speaking');
    statusTextEl.textContent = 'Assistant Speaking';
  });

  vapi.on('speech-end', () => {
    console.log('Assistant stopped speaking');
    statusTextEl.textContent = 'Listening';
  });

  vapi.on('message', (message) => {
    console.log('Message received:', message);
    
    if (message.type === 'transcript') {
      const role = message.role;
      const text = message.transcript || message.text || '';
      
      if (text) {
        addTranscript(role, text);
      }
    }
  });

  vapi.on('error', (error) => {
    console.error('Vapi error:', error);
    showError('Call error: ' + (error.message || 'Unknown error'));
  });
}

// Start call automatically
async function startCall() {
  try {
    console.log('Starting call with assistant:', assistantId);
    await vapi.start(assistantId);
  } catch (error) {
    console.error('Failed to start call:', error);
    showError('Failed to start call: ' + error.message);
  }
}

// Add transcript to UI
function addTranscript(role, text) {
  transcripts.push({ role, text });
  
  const messageEl = document.createElement('div');
  messageEl.className = `transcript-message ${role}`;
  messageEl.innerHTML = `<strong>${role === 'user' ? 'You' : 'Assistant'}</strong>${text}`;
  
  transcriptContainerEl.appendChild(messageEl);
  transcriptContainerEl.scrollTop = transcriptContainerEl.scrollHeight;
}

// Show error
function showError(message) {
  errorEl.textContent = message;
  errorEl.style.display = 'block';
  statusTextEl.textContent = 'Error';
  statusDotEl.classList.remove('connecting');
  statusDotEl.style.background = '#dc2626';
}

// Event listeners
function setupEventListeners() {
  // Mute/unmute
  muteBtnEl.addEventListener('click', () => {
    isMuted = !isMuted;
    vapi.setMuted(isMuted);
    
    if (isMuted) {
      muteBtnTextEl.textContent = 'Unmute';
      muteBtnEl.classList.add('muted');
    } else {
      muteBtnTextEl.textContent = 'Mute';
      muteBtnEl.classList.remove('muted');
    }
  });

  // End call
  endBtnEl.addEventListener('click', async () => {
    try {
      await vapi.stop();
    } catch (error) {
      console.error('Failed to end call:', error);
    }
  });

  // Auto-start call when page loads
  window.addEventListener('load', () => {
    console.log('Page loaded, starting call...');
    setTimeout(startCall, 500);
  });

  // Notify parent window when call starts/ends
  window.addEventListener('beforeunload', () => {
    if (window.opener && !window.opener.closed) {
      try {
        window.opener.postMessage({ type: 'vapi-call-closed' }, '*');
      } catch (e) {
        console.error('Failed to notify parent:', e);
      }
    }
  });
}

// Initialize when Vapi SDK is loaded
if (typeof Vapi !== 'undefined') {
  initVapi();
  setupEventListeners();
} else {
  // Wait for Vapi SDK to load
  window.addEventListener('load', () => {
    if (typeof Vapi !== 'undefined') {
      initVapi();
      setupEventListeners();
    } else {
      showError('Vapi SDK failed to load');
    }
  });
}
