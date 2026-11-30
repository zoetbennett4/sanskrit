import test from 'node:test';
import assert from 'node:assert/strict';
import {decodeTransfer,mergeProgress,STORAGE_KEY} from '../progress-transfer.mjs';

test('cross-host transfer preserves Unicode drafts and clears unknown destinations',()=>{
 const state={decks:{sandhi:{learned:['a'],queue:['b']}},nalaDrafts:{1:'Nala: ā, ṛ, ś — राजा'}};
 const hash='#transfer='+encodeURIComponent(JSON.stringify({key:STORAGE_KEY,version:1,state,page:'nala'}));
 assert.deepEqual(decodeTransfer(hash),{state,page:'nala'});
 assert.equal(decodeTransfer('#transfer=invalid'),null);
 assert.equal(decodeTransfer('#nala'),null);
 assert.equal(decodeTransfer('#transfer='+encodeURIComponent(JSON.stringify({key:'other',version:1,state}))),null);
});
test('transfer merges completed cards without overwriting newer drafts',()=>{
 const old={decks:{sandhi:{learned:['a'],queue:['b','c']}},nalaDrafts:{1:'old draft',2:'second verse'},tabs:{nala:'reading'}};
 const current={decks:{sandhi:{learned:['b'],queue:['c']}},nalaDrafts:{1:'new draft'},tabs:{nala:'vocabulary'}};
 const merged=mergeProgress(current,old);
 assert.deepEqual(merged.decks.sandhi,{learned:['a','b'],queue:['c']});
 assert.deepEqual(merged.nalaDrafts,{1:'new draft',2:'second verse'});
 assert.equal(merged.tabs.nala,'vocabulary');
});
