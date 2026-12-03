import test from 'node:test';
import assert from 'node:assert/strict';
import {FORMATIONS,STEM_RULES} from '../content.mjs';
import {PASSIVE_RULES,PASSIVE_FORMATIONS} from '../passive.mjs';
import {answersMatch,pendingQueue} from '../study.mjs';

// Independently transcribed from the formation examples on handout pp. 3–4.
const handoutExamples={
 pac:['pacya'],daś:['daśya'],vad:['udya'],vac:['ucya'],vap:['upya'],yaj:['ijya'],
 grah:['gṛhya'],prach:['pṛcchya'],svap:['supya'],vid:['vidya'],muc:['mucya'],sṛj:['sṛjya'],
 bandh:['badhya'],'śaṃs':['śasya'],ji:['jīya'],nī:['nīya'],śru:['śrūya'],pū:['pūya'],
 kṛ:['kriya'],stṝ:['stīrya'],pṝ:['pūrya'],khan:['khāya','khanya'],tan:['tāya','tanya'],
 yam:['yamya'],dā:['dīya']
};
const passive=root=>PASSIVE_FORMATIONS.find(x=>x.root===root);

test('every passive formation example in the handout has the stated stem and rule',()=>{
 assert.equal(Object.keys(handoutExamples).length,25);
 for(const [root,answers] of Object.entries(handoutExamples)){
  const q=passive(root);assert.ok(q,root);
  assert.deepEqual(q.answers,answers,root);
  assert.equal(q.origin,'handout',root);
  assert.ok(PASSIVE_RULES.some(r=>r.id===q.ruleId&&r.origin==='handout'),root);
 }
 assert.equal(new Set(FORMATIONS.map(x=>x.id)).size,FORMATIONS.length);
});
test('root types distinguish internal nasal loss, final nasals, and vowel changes',()=>{
 assert.match(passive('bandh').rule,/Internal nasal/);
 assert.match(passive('yam').label,/final m/);
 assert.match(passive('tan').label,/final n/);
 assert.equal(answersMatch('bandhya',passive('bandh').answers,true),false);
 assert.equal(answersMatch('śaṃsya',passive('śaṃs').answers,true),false);
 assert.equal(answersMatch('jiya',passive('ji').answers,true),false);
 assert.equal(answersMatch('śruya',passive('śru').answers,true),false);
 assert.equal(answersMatch('kṛya',passive('kṛ').answers,true),false);
 assert.equal(answersMatch('stūrya',passive('stṝ').answers,true),false);
 assert.equal(answersMatch('pīrya',passive('pṝ').answers,true),false);
 for(const root of ['tan','khan'])for(const answer of handoutExamples[root])assert.equal(answersMatch(answer+'-',passive(root).answers,true),true);
});
test('formation practice contains only roots and rules from the handout',()=>{
 assert.deepEqual(new Set(FORMATIONS.map(q=>q.root)),new Set(Object.keys(handoutExamples)));
 assert.equal(FORMATIONS.length,25);
 assert.deepEqual(FORMATIONS,PASSIVE_FORMATIONS);
 assert.deepEqual(STEM_RULES,PASSIVE_RULES);
 assert.equal(STEM_RULES.length,14);
 for(const q of FORMATIONS){
  assert.equal(q.group,'passive');assert.equal(q.origin,'handout');assert.equal(q.inputKind,'root');
  assert.equal(q.id,'passive-passive-'+q.root);
 }
 for(const r of STEM_RULES){assert.equal(r.group,'passive');assert.equal(r.origin,'handout');}
});
test('saved root queues drop removed material while keeping progress on retained roots',()=>{
 const ids=FORMATIONS.map(q=>q.id);
 const learned=['passive-passive-nī'];
 const oldQueue=['present-I-bhū','passive-aya → ya-coraya','passive-passive-kṛ','passive-passive-śās','passive-passive-pac'];
 const queue=pendingQueue(ids,learned,oldQueue,()=>0.5);
 assert.equal(queue.length,24);
 assert.deepEqual(queue.slice(0,2),['passive-passive-kṛ','passive-passive-pac']);
 assert.ok(queue.every(id=>ids.includes(id)));
 assert.ok(!queue.includes(learned[0]));
});
