import test from 'node:test';
import assert from 'node:assert/strict';
import {FORMATIONS,STEM_RULES} from '../content.mjs';
import {PASSIVE_RULES,PASSIVE_FORMATIONS} from '../passive.mjs';
import {answersMatch} from '../study.mjs';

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
test('earlier course exceptions remain separate and derived stems are not called roots',()=>{
 for(const root of ['smṛ','śās','dhyā','coraya','gaṇaya','bhāvaya'])assert.equal(passive(root).origin,'course',root);
 assert.equal(passive('coraya').inputKind,'stem');
 assert.equal(passive('coraya').id,'passive-aya → ya-coraya');
 assert.equal(passive('kṛ').id,'passive-passive-kṛ');
 assert.equal(passive('śās').answers[0],'śiṣya');
 assert.equal(PASSIVE_FORMATIONS.length,43);
 assert.equal(STEM_RULES.find(x=>x.example==='bhū → bhava-').group,'present');
 assert.equal(STEM_RULES.filter(x=>x.group==='present').length,6);
});
