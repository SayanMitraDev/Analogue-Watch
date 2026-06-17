// Generate 12 hour numbers around the clock
(function(){
  const ticks = document.getElementById('ticks');
  for(let i=1;i<=12;i++){
    const span = document.createElement('span');
    span.style.setProperty('--i', i);
    span.textContent = i;
    ticks.appendChild(span);
  }

  const hourHand = document.getElementById('hour');
  const minuteHand = document.getElementById('minute');
  const secondHand = document.getElementById('second');
  const digital = document.getElementById('digital');
  const toggleDark = document.getElementById('toggle-dark');
  const toggleSound = document.getElementById('toggle-sound');
  const toggleDigital = document.getElementById('toggle-digital');

  // Preferences
  const prefs = {
    dark: localStorage.getItem('clock_dark') === '1',
    sound: localStorage.getItem('clock_sound') === '1',
    mode: localStorage.getItem('clock_mode') || 'both' // 'both' | 'digital' | 'analog'
  };

  // WebAudio tick setup (created lazily)
  let audioCtx = null;
  function ensureAudio(){
    if(!audioCtx){
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    return audioCtx;
  }

  function playTick(){
    if(!prefs.sound) return;
    try{
      const ctx = ensureAudio();
      if(ctx.state === 'suspended') ctx.resume();
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'square';
      o.frequency.value = 1200;
      g.gain.value = 0.0001;
      o.connect(g);
      g.connect(ctx.destination);
      const now = ctx.currentTime;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.12, now + 0.001);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
      o.start(now);
      o.stop(now + 0.07);
    }catch(e){
      // ignore audio errors
      console.warn('Audio error', e);
    }
  }

  function setTime(){
    const now = new Date();
    const seconds = now.getSeconds();
    const minutes = now.getMinutes();
    const hours = now.getHours() % 12;

    const secondDeg = seconds * 6; // 360/60
    const minuteDeg = minutes * 6 + seconds * 0.1; // smooth
    const hourDeg = hours * 30 + minutes * 0.5; // 30deg per hour

    secondHand.style.transform = `translate(-50%,-100%) rotate(${secondDeg}deg)`;
    minuteHand.style.transform = `translate(-50%,-100%) rotate(${minuteDeg}deg)`;
    hourHand.style.transform = `translate(-50%,-100%) rotate(${hourDeg}deg)`;

    const hh = String(now.getHours()).padStart(2,'0');
    const mm = String(minutes).padStart(2,'0');
    const ss = String(seconds).padStart(2,'0');
    digital.textContent = `${hh}:${mm}:${ss}`;
    playTick();
  }

  setTime();
  setInterval(setTime,1000);

  // UI state helpers
  function applyDark(d){
    document.documentElement.classList.toggle('dark', d);
    toggleDark.setAttribute('aria-pressed', d ? 'true' : 'false');
    toggleDark.textContent = `Dark: ${d ? 'On' : 'Off'}`;
  }

  function applySound(s){
    prefs.sound = s;
    localStorage.setItem('clock_sound', s ? '1' : '0');
    toggleSound.setAttribute('aria-pressed', s ? 'true' : 'false');
    toggleSound.textContent = `Sound: ${s ? 'On' : 'Off'}`;
    if(s) ensureAudio();
  }

  function applyMode(m){
    prefs.mode = m;
    localStorage.setItem('clock_mode', m);
    toggleDigital.setAttribute('aria-pressed', m === 'digital' ? 'true' : 'false');
    toggleDigital.textContent = `Mode: ${m === 'both' ? 'Both' : m === 'digital' ? 'Digital' : 'Analog'}`;
    if(m === 'digital'){
      document.getElementById('clock').classList.add('hidden');
      digital.classList.add('only');
    }else if(m === 'analog'){
      document.getElementById('clock').classList.remove('hidden');
      digital.classList.remove('only');
      digital.style.display = 'none';
    }else{
      document.getElementById('clock').classList.remove('hidden');
      digital.classList.remove('only');
      digital.style.display = '';
    }
  }

  // Setup initial UI from prefs
  applyDark(prefs.dark);
  applySound(prefs.sound);
  applyMode(prefs.mode);

  // Event listeners
  toggleDark.addEventListener('click', ()=>{ prefs.dark = !prefs.dark; localStorage.setItem('clock_dark', prefs.dark ? '1' : '0'); applyDark(prefs.dark); });
  toggleSound.addEventListener('click', ()=>{ applySound(!prefs.sound); });
  // cycle mode: both -> digital -> analog -> both
  toggleDigital.addEventListener('click', ()=>{
    const order = ['both','digital','analog'];
    const idx = order.indexOf(prefs.mode);
    const next = order[(idx + 1) % order.length];
    applyMode(next);
  });

})();
