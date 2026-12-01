import test from 'node:test';
import assert from 'node:assert/strict';
import {profiles,keys,encodeNEC,capability} from '../web/ir.js';
// Decode transmitted timings independently; catch reversed bits or omitted leading byte.
function decode(pattern){
  assert.deepEqual(pattern.slice(0,2),[9000,4500]);
  assert.equal(pattern.length,67);assert.equal(pattern.at(-1),560);
  let word=0n;
  for(let i=2;i<66;i+=2){assert.equal(pattern[i],560);assert.ok([560,1690].includes(pattern[i+1]));word=(word<<1n)|BigInt(pattern[i+1]===1690);}
  return word.toString(16).padStart(8,'0').toUpperCase();
}
test('all profile commands round trip and fit Android transmit duration',()=>{
  for(const profile of Object.values(profiles)){
    assert.ok([24,40,44].includes(Object.keys(profile.codes).length));
    assert.equal(new Set(Object.values(profile.codes)).size,Object.keys(profile.codes).length);
    for(const key of Object.keys(profile.codes)){const pattern=encodeNEC(profile.codes[key]);assert.equal(decode(pattern),profile.codes[key]);assert.ok(pattern.reduce((a,b)=>a+b,0)<2_000_000);}
  }
});
test('known NEC On word retains leading zeros and bit order',()=>{
  const pattern=encodeNEC('00F7C03F');
  assert.deepEqual(pattern.slice(2,18),Array(8).fill([560,560]).flat());
  assert.deepEqual(pattern.slice(18,26),[560,1690,560,1690,560,1690,560,1690]);
  assert.equal(decode(pattern),'00F7C03F');
});
test('malformed commands are rejected',()=>{for(const code of ['F7C03F','GG000000','123456789','-0000001','0xF7C03F'])assert.throws(()=>encodeNEC(code));});
test('browser and bridge errors never claim hardware access',()=>{
  assert.equal(capability(undefined).available,false);
  assert.equal(capability({capabilities:()=>'{broken'}).available,false);
  assert.equal(capability({capabilities:()=>'{"available":false}'}).available,false);
  assert.equal(capability({capabilities:()=>'{"available":true}'}).available,true);
});
