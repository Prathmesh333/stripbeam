// NEC words in legacy MSB-first notation (including the leading 00 byte).
// Command values: https://github.com/wled/WLED/blob/main/wled00/ir_codes.h
export const keys=['brighter','darker','off','on','red','green','blue','white','reddish','greenish','deepblue','flash','orange','turquoise','purple','strobe','yellowish','cyan','magenta','fade','yellow','aqua','pink','smooth'];
const modern=['F700FF','F7807F','F740BF','F7C03F','F720DF','F7A05F','F7609F','F7E01F','F710EF','F7906F','F750AF','F7D02F','F730CF','F7B04F','F7708F','F7F00F','F708F7','F78877','F748B7','F7C837','F728D7','F7A857','F76897','F7E817'];
const older=['FF906F','FFB847','FFF807','FFB04F','FF9867','FFD827','FF8877','FFA857','FFE817','FF48B7','FF6897','FFB24D','FF02FD','FF32CD','FF20DF','FF00FF','FF50AF','FF7887','FF708F','FF58A7','FF38C7','FF28D7','FFF00F','FF30CF'];
export const profiles={standard:{label:'24-key RGB · standard',codes:Object.fromEntries(keys.map((k,i)=>[k,'00'+modern[i]]))},older:{label:'24-key RGB · alternate',codes:Object.fromEntries(keys.map((k,i)=>[k,'00'+older[i]]))}};
const keys44=['brighter','darker','off','on','red','green','blue','white','reddish','greenish','deepblue','warmwhite2','orange','turquoise','purple','warmwhite','yellowish','cyan','magenta','coldwhite','yellow','aqua','pink','coldwhite2','redplus','greenplus','blueplus','quick','redminus','greenminus','blueminus','slow','diy1','diy2','diy3','auto','diy4','diy5','diy6','flash','jump3','jump7','fade3','fade7'];
const codes44=['FF3AC5','FFBA45','FF827D','FF02FD','FF1AE5','FF9A65','FFA25D','FF22DD','FF2AD5','FFAA55','FF926D','FF12ED','FF0AF5','FF8A75','FFB24D','FF32CD','FF38C7','FFB847','FF7887','FFF807','FF18E7','FF9867','FF58A7','FFD827','FF28D7','FFA857','FF6897','FFE817','FF08F7','FF8877','FF48B7','FFC837','FF30CF','FFB04F','FF708F','FFF00F','FF10EF','FF906F','FF50AF','FFD02F','FF20DF','FFA05F','FF609F','FFE01F'];
profiles.rgb44={label:'44-key RGB',codes:Object.fromEntries(keys44.map((k,i)=>[k,'00'+codes44[i]]))};
const rgb40Extras = {
  whiteplus: 'FF28D7', whiteminus: 'FFA857', whiteoff: 'FF6897', whiteon: 'FFE817',
  white25: 'FF08F7', white50: 'FF8877', white75: 'FF48B7', white100: 'FFC837',
  jump3: 'FF30CF', fade3: 'FFB04F', jump7: 'FF708F', quick: 'FFF00F',
  fade7: 'FF10EF', flash: 'FF906F', auto: 'FF50AF', slow: 'FFD02F',
};
profiles.rgb40 = {
  label: '40-key RGB',
  codes: {
    // The 40- and 44-key remotes share their first 24 commands.
    ...Object.fromEntries(keys44.slice(0, 24).map((key, index) => [key, '00' + codes44[index]])),
    ...Object.fromEntries(Object.entries(rgb40Extras).map(([key, code]) => [key, '00' + code])),
  },
};
export function encodeNEC(hex){
  if(!/^[0-9a-f]{8}$/i.test(hex)) throw new Error('Use exactly 8 hexadecimal digits.');
  const bits=BigInt('0x'+hex), pattern=[9000,4500];
  for(let bit=31;bit>=0;bit--) pattern.push(560,((bits>>BigInt(bit))&1n)?1690:560);
  pattern.push(560);return pattern;
}
export function capability(bridge){
  if(!bridge) return {available:false,message:'Browser preview · no IR access',detail:'A regular browser cannot use the built-in IR blaster. These controls preview commands only. Use the Android app to check the actual emitter.'};
  try {const info=JSON.parse(bridge.capabilities());return {available:info.available===true,message:info.available?'Android IR emitter detected':'No IR emitter detected',detail:info.available?'Point the top of your phone at the strip’s receiver. IR is one-way: check the lights to confirm.':'This device does not expose an IR emitter through Android. A camera or proximity sensor cannot replace it.'};}
  catch {return {available:false,message:'IR check failed',detail:'The Android bridge could not check the emitter. Reopen the app and try again.'};}
}
