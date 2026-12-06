import test from 'node:test';
import assert from 'node:assert/strict';
import {NOUNS} from '../content.mjs';
import {PARADIGMS,PARSE_QUESTIONS,assessParadigm} from '../study.mjs';
import {endingPracticeParadigm} from '../paradigm-endings.mjs';
import {NOUN_EXAM_TYPES,NOUN_CHART_ORDER,nounMatchesType,nounOptionLabel,orderedNouns,isNounChartModel} from '../noun-scope.mjs';

test('every exam-sheet stem class and required gender has an accessible reference model',()=>{
 const expected={a:['masculine','neuter'],i:['masculine','neuter','feminine'],u:['masculine','neuter','feminine'],ā:['feminine'],ī:['feminine'],'ṛ-agent':['masculine'],'ṛ-kinship':['masculine','feminine']};
 assert.deepEqual(NOUN_EXAM_TYPES.map(t=>t.id),Object.keys(expected));
 const ids=new Set();
 for(const type of NOUN_EXAM_TYPES){
  const models=type.models.map(id=>NOUNS.find(n=>n.id===id));
  for(const model of models){assert.ok(model);assert.ok(nounMatchesType(model,type.id));assert.ok(isNounChartModel(model));ids.add(model.id);}
  assert.deepEqual([...new Set(models.map(n=>n.gender))].sort(),expected[type.id].sort());
 }
 assert.deepEqual(ids,new Set(NOUN_CHART_ORDER));
 assert.equal(ids.size,14);
 assert.deepEqual(orderedNouns(NOUNS).filter(isNounChartModel).map(n=>n.id),NOUN_CHART_ORDER);
 for(const id of ['deva','phala','agni','vāri','mati','bhānu','madhu','dhenu','senā','nadī','pitṛ','mātṛ','kartṛ','svasṛ'])assert.ok(ids.has(id),id);
});
test('short i and feminine long ī remain distinct in filtering, labels, and forms',()=>{
 assert.deepEqual(NOUNS.filter(n=>nounMatchesType(n,'ī')).map(n=>n.id),['nadī']);
 assert.deepEqual(new Set(NOUNS.filter(n=>nounMatchesType(n,'i')).map(n=>n.id)),new Set(['agni','vāri','mati']));
 assert.equal(nounOptionLabel(NOUNS.find(n=>n.id==='nadī')),'ī-stem · feminine · nadī-');
 assert.equal(nounOptionLabel(NOUNS.find(n=>n.id==='mati')),'i-stem · feminine · mati-');
});
test('all 24 feminine ī forms follow Perry §183 in charts, practice, endings, and parsing',()=>{
 // Rows: N, A, I, D, Ab, G, L, V; columns: singular, dual, plural.
 const expected=[['nadī','nadyau','nadyas'],['nadīm','nadyau','nadīs'],['nadyā','nadībhyām','nadībhis'],['nadyai','nadībhyām','nadībhyas'],['nadyās','nadībhyām','nadībhyas'],['nadyās','nadyos','nadīnām'],['nadyām','nadyos','nadīṣu'],['nadi','nadyau','nadyas']];
 const p=PARADIGMS.find(p=>p.id==='n-nadī');
 assert.deepEqual(p.forms.map(row=>row.map(cell=>cell[0])),expected);
 assert.equal(assessParadigm(p,expected.flat()).complete,true);
 const endings=endingPracticeParadigm(p);
 assert.equal(assessParadigm(endings,expected.flat().map(x=>x.slice(3))).complete,true);
 assert.equal(endings.forms[0][0][0],'-ī');assert.equal(endings.forms[7][0][0],'-i');
 for(const form of new Set(expected.flat()))assert.ok(PARSE_QUESTIONS.some(q=>q.lemma==='nadī'&&q.form===form),form);
 const syncretic=PARSE_QUESTIONS.find(q=>q.lemma==='nadī'&&q.form==='nadyās');
 assert.deepEqual(new Set(syncretic.analyses.map(a=>a.case)),new Set(['ablative','genitive']));
});
test('the sister exception is shown without multiplying ordinary kinship reference charts',()=>{
 const models=orderedNouns(NOUNS).filter(n=>isNounChartModel(n)&&nounMatchesType(n,'ṛ-kinship'));
 assert.deepEqual(models.map(n=>n.id),['pitṛ','mātṛ','svasṛ']);
 const sister=PARADIGMS.find(p=>p.id==='n-svasṛ'),mother=PARADIGMS.find(p=>p.id==='n-mātṛ');
 assert.equal(sister.forms[1][0][0],'svasāram');assert.equal(sister.forms[1][2][0],'svasṝs');
 assert.equal(mother.forms[1][0][0],'mātaram');
 assert.ok(NOUNS.find(n=>n.id==='duhitṛ'));assert.ok(NOUNS.find(n=>n.id==='bhartṛ'));
});
test('exam-excluded nouns do not enter the noun model pool',()=>{
 for(const stem of ['go','nau','dhī','bhū','strī','vadhū'])assert.equal(NOUNS.some(n=>n.stem===stem),false,stem);
 assert.equal(NOUNS.some(n=>n.gender==='feminine'&&n.stem.endsWith('ū')),false);
});
