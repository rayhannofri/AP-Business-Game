import assert from 'node:assert/strict'
import test from 'node:test'
import {detectOnsets,emptyStats,judge,makeNotes,rhythmAccuracy,scoreHit} from '../src/rhythm.ts'

test('timing thresholds, combo and accuracy are consistent',()=>{
 assert.deepEqual([0,-45,46,90,-91,140,141].map(ms=>judge(ms)),['PERFECT','PERFECT','GREAT','GREAT','GOOD','GOOD','MISS'])
 let stats=scoreHit(emptyStats(),'PERFECT')
 stats=scoreHit(stats,'GREAT')
 assert.equal(stats.combo,2)
 assert.equal(stats.maxCombo,2)
 stats=scoreHit(stats,'MISS')
 assert.equal(stats.combo,0)
 assert.equal(stats.maxCombo,2)
 assert.equal(rhythmAccuracy(stats),100*1.75/3)
})
test('onset analysis follows changing pulse intervals and generates sustained notes on harder maps',()=>{
 const rate=12000
 const samples=new Float32Array(rate*16)
 const expected=[.8,1.55,2.3,3.05,3.8,4.55,5.3,6.05,6.45,6.85,7.25,7.65,8.05,8.45,8.85,9.25,9.65,10.05,10.45,10.85,11.25,11.65,12.05]
 for(const at of expected)for(let j=0;j<500;j++)samples[Math.round(at*rate)+j]=Math.sin(j*.08)*Math.exp(-j/180)*.95
 const beats=detectOnsets(samples,rate)
 assert.ok(expected.every(at=>beats.some(value=>Math.abs(value-at)<.04)))
 assert.deepEqual(detectOnsets(new Float32Array(rate),rate),[])
 assert.ok(makeNotes(beats,'easy').every(note=>note.kind==='tap'))
 const expert=makeNotes(beats,'expert')
 assert.ok(expert.some(note=>note.kind==='hold'))
 assert.ok(expert.some(note=>note.kind==='slider'))
 assert.ok(expert.every((note,i)=>!i||note.at>expert[i-1].at+expert[i-1].duration))
})
