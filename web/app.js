import { profiles, capability } from './ir.js';

const byId = id => document.getElementById(id);
const profileSelect = byId('profile');
const bridge = window.PlainIR;
const hardware = capability(bridge);
const loopButton = byId('colour-loop');
const appearance = byId('amoled');
try { appearance.checked = localStorage.getItem('led-appearance') !== 'graphite'; } catch {}
function applyAppearance() {
  document.documentElement.dataset.appearance = appearance.checked ? 'black' : 'graphite';
}
appearance.addEventListener('change', () => {
  applyAppearance();
  try { localStorage.setItem('led-appearance', appearance.checked ? 'black' : 'graphite'); } catch {}
});
applyAppearance();
document.documentElement.classList.toggle('native-remote', Boolean(bridge));
const labels = {
  on: 'On', off: 'Off', darker: 'Decrease brightness', brighter: 'Increase brightness',
  red: 'Red', green: 'Green', blue: 'Blue', white: 'White', reddish: 'Coral',
  greenish: 'Mint', deepblue: 'Deep blue', orange: 'Orange', turquoise: 'Teal',
  purple: 'Purple', yellowish: 'Amber', cyan: 'Cyan', magenta: 'Magenta',
  yellow: 'Yellow', aqua: 'Sky blue', pink: 'Pink', flash: 'Flash',
  strobe: 'Strobe', fade: 'Fade', smooth: 'Smooth', warmwhite2: 'Warmest white',
  warmwhite: 'Warm white', coldwhite: 'Cool white', coldwhite2: 'Coolest white',
  redplus: 'Red +', greenplus: 'Green +', blueplus: 'Blue +', quick: 'Faster',
  redminus: 'Red −', greenminus: 'Green −', blueminus: 'Blue −', slow: 'Slower',
  diy1: 'DIY 1', diy2: 'DIY 2', diy3: 'DIY 3', diy4: 'DIY 4', diy5: 'DIY 5',
  whiteplus: 'White +', whiteminus: 'White −', whiteoff: 'White off', whiteon: 'White on', white25: 'White 25%', white50: 'White 50%',
  white75: 'White 75%', white100: 'White 100%',
  diy6: 'DIY 6', auto: 'Auto', jump3: 'Jump 3', jump7: 'Jump 7', fade3: 'Fade 3', fade7: 'Fade 7',
};
const swatches = {
  red: '#f95d6b', green: '#5ada8d', blue: '#678cff', white: '#f7f5eb',
  reddish: '#ff8074', orange: '#ff9e54', yellowish: '#ffbd60', yellow: '#f4dd65',
  greenish: '#9de5a6', turquoise: '#50d9c4', cyan: '#6de7ef', aqua: '#7dc4ff',
  deepblue: '#5559e7', purple: '#ae89ff', magenta: '#e87adc', pink: '#ffa4cd',
  warmwhite2: '#ffc78b', warmwhite: '#ffddb6', coldwhite: '#e2f1ff', coldwhite2: '#c8e5ff',
};
const groups = {
  power: ['on', 'off'],
  brightness: ['darker', 'brighter'],
  colours: Object.keys(swatches),
  effects: ['flash', 'strobe', 'fade', 'smooth', 'jump3', 'jump7', 'fade3', 'fade7', 'auto'],
  extras: ['redplus', 'greenplus', 'blueplus', 'quick', 'redminus', 'greenminus', 'blueminus',
    'slow', 'diy1', 'diy2', 'diy3', 'diy4', 'diy5', 'diy6',
    'whiteplus', 'whiteminus', 'whiteoff', 'whiteon', 'white25', 'white50', 'white75', 'white100'],
};
const iconPaths = {
  on: 'M12 3v8m5.65-4.65a8 8 0 1 1-11.3 0',
  off: 'M12 3v8m5.65-4.65a8 8 0 1 1-11.3 0',
  darker: 'M5 12h14',
  brighter: 'M5 12h14m-7-7v14',
};
let lastButton;
let feedbackTimer;
let loopTimer;
let loopIndex = 0;
const loopColours = ['red', 'orange', 'yellow', 'green', 'aqua', 'blue', 'purple'];

function stopLoop() {
  if (loopTimer === undefined) return;
  clearInterval(loopTimer);
  loopTimer = undefined;
  loopButton.setAttribute('aria-pressed', 'false');
  loopButton.querySelector('.loop-state').textContent = 'Start';
}

loopButton.hidden = !hardware.available;
function sendLoopColour() {
  const { codes } = profiles[profileSelect.value];
  const colour = loopColours[loopIndex];
  loopIndex = (loopIndex + 1) % loopColours.length;
  try {
    if (!JSON.parse(bridge.transmitHex(codes[colour])).ok) throw new Error();
  } catch {
    stopLoop();
    byId('error').textContent = 'Colour loop stopped. Try again.';
    byId('error').hidden = false;
  }
}
loopButton.addEventListener('click', () => {
  if (loopTimer !== undefined) {
    stopLoop();
    return;
  }
  byId('error').hidden = true;
  loopIndex = 0;
  loopButton.setAttribute('aria-pressed', 'true');
  loopButton.querySelector('.loop-state').textContent = 'Stop';
  loopTimer = setInterval(sendLoopColour, 1800);
  sendLoopColour();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopLoop();
});
window.addEventListener('plainledpause', stopLoop);

function addIcon(button, path) {
  const ns = 'http://www.w3.org/2000/svg';
  const icon = document.createElementNS(ns, 'svg');
  icon.setAttribute('viewBox', '0 0 24 24');
  icon.setAttribute('aria-hidden', 'true');
  const line = document.createElementNS(ns, 'path');
  line.setAttribute('d', path);
  icon.append(line);
  button.append(icon);
}

function send(button, key, code) {
  stopLoop();
  byId('error').hidden = true;
  if (hardware.available) {
    try {
      if (!JSON.parse(bridge.transmitHex(code)).ok) throw new Error();
    } catch {
      byId('error').textContent = 'Could not send the command. Try again.';
      byId('error').hidden = false;
      return;
    }
  }
  lastButton?.classList.remove('sent');
  lastButton = button;
  button.classList.add('sent');
  clearTimeout(feedbackTimer);
  feedbackTimer = setTimeout(() => button.classList.remove('sent'), 380);
  byId('feedback').textContent = hardware.available
    ? labels[key] + ' command sent.'
    : 'No infrared signal sent.';
}

function makeButton(key, code) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'key';
  button.dataset.command = key;
  button.disabled = Boolean(bridge) && !hardware.available;
  if (iconPaths[key]) addIcon(button, iconPaths[key]);
  if (swatches[key]) {
    const swatch = document.createElement('span');
    swatch.className = 'swatch';
    swatch.style.backgroundColor = swatches[key];
    swatch.setAttribute('aria-hidden', 'true');
    button.append(swatch);
  }
  const label = document.createElement('span');
  label.textContent = labels[key];
  if (groups.brightness.includes(key)) label.className = 'sr-only';
  button.append(label);
  button.addEventListener('click', () => send(button, key, code));
  return button;
}

function render() {
  stopLoop();
  document.documentElement.dataset.profile = profileSelect.value;
  const { codes } = profiles[profileSelect.value];
  for (const [group, keys] of Object.entries(groups)) {
    byId(group).replaceChildren(...keys.filter(key => codes[key]).map(key => makeButton(key, codes[key])));
  }
  byId('advanced').hidden = byId('extras').childElementCount === 0;
  byId('advanced').open = false;
  byId('error').hidden = true;
}

for (const [id, label] of Object.entries({
  standard: '24-key RGB',
  older: '24-key RGB (alternate)',
  rgb40: '40-key RGB',
  rgb44: '44-key RGB',
})) {
  profileSelect.add(new Option(label, id));
}
try {
  const saved = localStorage.getItem('led-profile');
  if (Object.hasOwn(profiles, saved)) profileSelect.value = saved;
} catch {}
profileSelect.addEventListener('change', () => {
  try { localStorage.setItem('led-profile', profileSelect.value); } catch {}
  render();
});
if (!hardware.available) {
  const notice = byId('availability');
  notice.textContent = bridge
    ? 'This phone cannot send infrared signals.'
    : 'A browser cannot send infrared signals.';
  notice.hidden = false;
}
render();
