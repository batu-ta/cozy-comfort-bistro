/* ==========================================================================
   COZY COMFORT BISTRO - APP LOGIC (THEMES, SYNTH AUDIO, QUIZ, BUILDER)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  // ==========================================================================
  // 1. COZY THEMES TOGGLE
  // ==========================================================================
  const themeBtns = document.querySelectorAll('.theme-btn');
  
  themeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Remove active class from all theme buttons
      themeBtns.forEach(b => b.classList.remove('active'));
      // Add active class to clicked button
      btn.classList.add('active');
      
      // Get selected theme
      const theme = btn.getAttribute('data-theme');
      
      // Reset body classes and add new theme
      document.body.className = '';
      document.body.classList.add(`theme-${theme}`);
    });
  });

  // ==========================================================================
  // 2. WEB AUDIO API SYNTHESIS (AMBIENT SOUNDSCAPES)
  // ==========================================================================
  let audioContext = null;
  let rainNoiseSource = null;
  let rainGainNode = null;
  let fireRumbleSource = null;
  let fireRumbleGain = null;
  let fireCrackleGain = null;
  
  let isRainPlaying = false;
  let isFirePlaying = false;

  const soundBtns = document.querySelectorAll('.sound-btn');

  // Initialize Web Audio Context
  function initAudio() {
    if (!audioContext) {
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioContext.state === 'suspended') {
      audioContext.resume();
    }
  }

  // Generate White Noise Buffer
  function createNoiseBuffer() {
    const bufferSize = 2 * audioContext.sampleRate;
    const noiseBuffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }
    return noiseBuffer;
  }

  // RAIN SYNTHESIZER
  function startRain() {
    if (isRainPlaying) return;
    initAudio();

    // 1. White Noise Source
    const noiseBuffer = createNoiseBuffer();
    rainNoiseSource = audioContext.createBufferSource();
    rainNoiseSource.buffer = noiseBuffer;
    rainNoiseSource.loop = true;

    // 2. Low-Pass Filter (removes high harsh frequencies, sounds like rumbling rain)
    const lowpassFilter = audioContext.createBiquadFilter();
    lowpassFilter.type = 'lowpass';
    lowpassFilter.frequency.setValueAtTime(450, audioContext.currentTime);

    // 3. Band-Pass Filter (adds the high patter/click sounds of water drops)
    const bandpassFilter = audioContext.createBiquadFilter();
    bandpassFilter.type = 'bandpass';
    bandpassFilter.frequency.setValueAtTime(1200, audioContext.currentTime);
    bandpassFilter.Q.setValueAtTime(1.5, audioContext.currentTime);

    // Gain Nodes
    rainGainNode = audioContext.createGain();
    rainGainNode.gain.setValueAtTime(0, audioContext.currentTime); // start at silent
    
    const patterGain = audioContext.createGain();
    patterGain.gain.setValueAtTime(0.02, audioContext.currentTime);

    // Connect nodes
    rainNoiseSource.connect(lowpassFilter);
    lowpassFilter.connect(rainGainNode);

    rainNoiseSource.connect(bandpassFilter);
    bandpassFilter.connect(patterGain);
    patterGain.connect(rainGainNode);

    rainGainNode.connect(audioContext.destination);

    // Start source and fade in
    rainNoiseSource.start(0);
    rainGainNode.gain.linearRampToValueAtTime(0.2, audioContext.currentTime + 1.5); // 1.5s fade-in
    isRainPlaying = true;
  }

  function stopRain() {
    if (!isRainPlaying) return;
    if (rainGainNode && rainNoiseSource) {
      rainGainNode.gain.linearRampToValueAtTime(0, audioContext.currentTime + 0.8); // fade-out
      setTimeout(() => {
        try {
          rainNoiseSource.stop();
          rainNoiseSource.disconnect();
          rainGainNode.disconnect();
        } catch (e) {}
      }, 900);
    }
    isRainPlaying = false;
  }

  // FIREPLACE SYNTHESIZER
  function startFire() {
    if (isFirePlaying) return;
    initAudio();

    // 1. Rumble sound (Pink/Brown noise simulated with heavily low-passed white noise)
    const noiseBuffer = createNoiseBuffer();
    fireRumbleSource = audioContext.createBufferSource();
    fireRumbleSource.buffer = noiseBuffer;
    fireRumbleSource.loop = true;

    const lowpass = audioContext.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(80, audioContext.currentTime); // deep rumble

    fireRumbleGain = audioContext.createGain();
    fireRumbleGain.gain.setValueAtTime(0, audioContext.currentTime);

    fireRumbleSource.connect(lowpass);
    lowpass.connect(fireRumbleGain);
    fireRumbleGain.connect(audioContext.destination);

    fireRumbleSource.start(0);
    fireRumbleGain.gain.linearRampToValueAtTime(0.35, audioContext.currentTime + 1.5);

    // 2. Crackling sparks (scheduled clicking impulses)
    fireCrackleGain = audioContext.createGain();
    fireCrackleGain.gain.setValueAtTime(0.18, audioContext.currentTime);
    fireCrackleGain.connect(audioContext.destination);

    isFirePlaying = true;
    playCrackleLoop();
  }

  // Crackle impulse generator
  function playCrackleLoop() {
    if (!isFirePlaying) return;

    // Random timing for next crackle (50ms to 750ms)
    const nextCrackleTime = Math.random() * 700 + 50;

    setTimeout(() => {
      if (!isFirePlaying) return;

      // 20ms short crackle impulse
      const sampleRate = audioContext.sampleRate;
      const bufferSize = sampleRate * 0.02; 
      const buffer = audioContext.createBuffer(1, bufferSize, sampleRate);
      const data = buffer.getChannelData(0);

      // White noise with exponential decay
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / 150);
      }

      const source = audioContext.createBufferSource();
      source.buffer = buffer;

      // Bandpass filter to make it sound like crisp wood snapping
      const filter = audioContext.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1500 + Math.random() * 2000, audioContext.currentTime);
      filter.Q.setValueAtTime(4, audioContext.currentTime);

      const popGain = audioContext.createGain();
      popGain.gain.setValueAtTime(0.2 + Math.random() * 0.5, audioContext.currentTime);

      source.connect(filter);
      filter.connect(popGain);
      popGain.connect(fireCrackleGain);

      source.start(0);

      // Re-trigger loop
      playCrackleLoop();
    }, nextCrackleTime);
  }

  function stopFire() {
    if (!isFirePlaying) return;
    isFirePlaying = false; // stops the recursive crackle loop

    if (fireRumbleGain && fireRumbleSource) {
      fireRumbleGain.gain.linearRampToValueAtTime(0, audioContext.currentTime + 0.8);
      setTimeout(() => {
        try {
          fireRumbleSource.stop();
          fireRumbleSource.disconnect();
          fireRumbleGain.disconnect();
          fireCrackleGain.disconnect();
        } catch (e) {}
      }, 900);
    }
  }

  // Handle Soundscape Toggles
  soundBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      soundBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const sound = btn.getAttribute('data-sound');

      if (sound === 'none') {
        stopRain();
        stopFire();
      } else if (sound === 'rain') {
        stopFire();
        startRain();
      } else if (sound === 'fire') {
        stopRain();
        startFire();
      }
    });
  });

  // ==========================================================================
  // 3. CSS ART INTERACTIVE MARSHMALLOW BOUNCE
  // ==========================================================================
  const cocoaCup = document.getElementById('cocoa-cup');
  const liquidContainer = document.querySelector('.cocoa-liquid');

  cocoaCup.addEventListener('click', (e) => {
    // Prevent double marsh if clicking handle specifically
    if (e.target.classList.contains('handle')) return;

    // Get click location relative to cup
    const rect = liquidContainer.getBoundingClientRect();
    const clickX = e.clientX - rect.left - 9; // offset half marshmallow width
    const clickY = e.clientY - rect.top - 6;

    // Create marshmallow element
    const marsh = document.createElement('div');
    marsh.className = 'dynamic-marshmallow';
    
    // Set random rotation angle and custom position
    const rotation = Math.random() * 90 - 45;
    marsh.style.setProperty('--rot', `${rotation}deg`);
    marsh.style.left = `${Math.max(10, Math.min(clickX, 110))}px`;
    marsh.style.top = `${Math.max(4, Math.min(clickY, 20))}px`;

    // Append to cup liquid
    liquidContainer.appendChild(marsh);

    // Remove marshmallow after 4s (animation completes)
    setTimeout(() => {
      marsh.remove();
    }, 4000);
  });

  // ==========================================================================
  // 4. SOUL FOOD MATCHER: INTERACTIVE QUIZ
  // ==========================================================================
  const quizSteps = document.querySelectorAll('.quiz-step');
  const progressFill = document.getElementById('progress-fill');
  
  let quizAnswers = {
    mood: '',
    weather: '',
    taste: ''
  };

  // Re-attach event listeners for option buttons
  function attachQuizEvents() {
    const optionBtns = document.querySelectorAll('.option-btn');
    optionBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const step = parseInt(btn.closest('.quiz-step').getAttribute('data-step'), 10);
        const value = btn.getAttribute('data-val');

        // Store answers
        if (step === 1) quizAnswers.mood = value;
        if (step === 2) quizAnswers.weather = value;
        if (step === 3) quizAnswers.taste = value;

        // Transition steps
        if (step < 3) {
          goToQuizStep(step + 1);
        } else {
          showQuizResult();
        }
      });
    });
  }

  function goToQuizStep(stepNum) {
    quizSteps.forEach(step => step.classList.remove('active'));
    document.querySelector(`.quiz-step[data-step="${stepNum}"]`).classList.add('active');

    // Update progress bar
    const progressPerc = stepNum === 1 ? 25 : stepNum === 2 ? 50 : 75;
    progressFill.style.width = `${progressPerc}%`;
  }

  // Recommend comfort foods based on combinations
  function showQuizResult() {
    quizSteps.forEach(step => step.classList.remove('active'));
    const resultStep = document.getElementById('quiz-result');
    resultStep.classList.add('active');
    progressFill.style.width = '100%';

    let dishName = '';
    let dishDesc = '';
    let dishMeta = '';

    const { mood, weather, taste } = quizAnswers;

    // Decision Logic
    if (taste === 'sweet') {
      dishName = 'Warm Chocolate Chip Cookies';
      dishDesc = 'Gooey, freshly baked, and smelling like caramel and browned butter. Perfect for soothing a nostalgic soul or treating yourself on a gray evening.';
      dishMeta = 'Best enjoyed with: A tall glass of warm milk and your favorite blanket.';
    } else if (taste === 'hot' || mood === 'chilled') {
      dishName = 'Steaming Tonkotsu Ramen';
      dishDesc = 'Rich, milky pork broth simmered for hours, served over fresh noodles, soft-boiled marinated egg, and pork belly. It warms you from the inside out.';
      dishMeta = 'Best enjoyed with: Ambient rain sound and dim ambient lighting.';
    } else if (taste === 'creamy' || mood === 'stressed') {
      dishName = 'Crispy Baked Mac & Cheese';
      dishDesc = 'Elbow macaroni folded in a rich Cheddar and Gruyere Mornay sauce, topped with toasted panko breadcrumbs. The ultimate stress-reliever.';
      dishMeta = 'Best enjoyed in: A cast iron skillet, hot out of the oven.';
    } else {
      dishName = 'Hearty Beef Stew & Potatoes';
      dishDesc = 'Tender chunks of slow-cooked beef, carrots, and celery in a thick, rich red-wine broth, served over a mound of creamy mashed potatoes.';
      dishMeta = 'Best enjoyed with: A crackling fireplace sound and family stories.';
    }

    resultStep.innerHTML = `
      <div class="result-card">
        <span class="subtitle">Your Healing Match</span>
        <h3>${dishName}</h3>
        <p>${dishDesc}</p>
        <p class="result-meta"><em>${dishMeta}</em></p>
        <button class="btn btn-primary" id="restart-quiz-btn">Restart Matcher</button>
      </div>
    `;

    // Restart button event
    document.getElementById('restart-quiz-btn').addEventListener('click', () => {
      quizAnswers = { mood: '', weather: '', taste: '' };
      goToQuizStep(1);
    });
  }

  attachQuizEvents();

  // ==========================================================================
  // 5. INTERACTIVE VIRTUAL PLATE BUILDER
  // ==========================================================================
  const builderBtns = document.querySelectorAll('.builder-btn');
  const plateBase = document.getElementById('plate-base');
  const plateMain = document.getElementById('plate-main');
  const plateGarnish = document.getElementById('plate-garnish');
  const builderSummary = document.getElementById('builder-summary');

  let currentPlate = {
    base: 'empty',
    main: 'empty',
    garnish: 'empty'
  };

  builderBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const container = btn.closest('.builder-buttons');
      const layer = container.getAttribute('data-layer');
      const val = btn.getAttribute('data-val');

      // Toggle active classes within the current section
      container.querySelectorAll('.builder-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      // Update state
      currentPlate[layer] = val;

      // Update visual layers on the plate
      if (layer === 'base') {
        plateBase.className = 'plate-base-layer';
        if (val !== 'empty') {
          plateBase.classList.add('active');
          plateBase.setAttribute('data-food', val);
        }
      } else if (layer === 'main') {
        plateMain.className = 'plate-main-layer';
        if (val !== 'empty') {
          plateMain.classList.add('active');
          plateMain.setAttribute('data-food', val);
        }
      } else if (layer === 'garnish') {
        plateGarnish.className = 'plate-garnish-layer';
        if (val !== 'empty') {
          plateGarnish.classList.add('active');
          plateGarnish.setAttribute('data-food', val);
        }
      }

      updatePlateSummary();
    });
  });

  function updatePlateSummary() {
    const baseNames = { empty: 'Empty', mash: 'Fluffy Mashed Potatoes', pasta: 'Fresh Swirly Pasta', rice: 'Buttered Rice' };
    const mainNames = { empty: 'nothing', stew: 'Hearty Beef Stew', mac: 'Gooey Mac & Cheese', chili: 'Warming Bean Chili' };
    const garnishNames = { empty: 'no toppings', cheese: 'Melting Cheddar', butter: 'a pat of melting Butter', parsley: 'Fresh Parsley' };

    let summaryText = '';
    const { base, main, garnish } = currentPlate;

    if (base === 'empty' && main === 'empty' && garnish === 'empty') {
      summaryText = 'Plate Description: Empty plate. Choose some comfort food!';
    } else {
      summaryText = `Plate Description: A base of ${baseNames[base]}, topped with ${mainNames[main]}, and finished with ${garnishNames[garnish]}.`;
    }

    builderSummary.textContent = summaryText;
  }

});
