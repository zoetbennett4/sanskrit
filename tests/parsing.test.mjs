import test from 'node:test';
import assert from 'node:assert/strict';
import {PARSE_QUESTIONS,featureTargets} from '../study.mjs';
import {assessParsings,parsingSelections,toggleAdditionalParsings,addParsing,removeParsing} from '../parsing.mjs';

const selections=analysis=>Object.fromEntries(Object.entries(analysis).map(([key,value])=>[key,[value]]));
const find=(lemma,form)=>PARSE_QUESTIONS.find(q=>q.lemma===lemma&&q.form===form);

test('separate noun readings preserve case and number relationships',()=>{
 const q=find('phala','phale');
 const dual={case:['nominative','accusative','vocative'],number:['dual'],gender:['neuter']};
 const singular={case:['locative'],number:['singular'],gender:['neuter']};
 const complete=assessParsings(q,[dual,singular]);
 assert.equal(complete.correct,true);assert.equal(complete.matched,4);
 const missing=assessParsings(q,[dual]);
 assert.equal(missing.correct,false);assert.equal(missing.missing.length,1);assert.equal(missing.rows[0].correct,true);
 const mixed=assessParsings(q,[featureTargets(q)]);
 assert.equal(mixed.correct,false);assert.ok(mixed.rows[0].invalid>0);
});
test('verb parsing checks full person/number/mood/voice tuples',()=>{
 const q=find('bandh','badhnīta');
 assert.equal(q.analyses.length,2);
 assert.equal(assessParsings(q,q.analyses.map(selections)).correct,true);
 assert.equal(assessParsings(q,[featureTargets(q)]).correct,false);
 const swapped=q.analyses.map(selections);
 [swapped[0].voice,swapped[1].voice]=[swapped[1].voice,swapped[0].voice];
 assert.equal(assessParsings(q,swapped).correct,false);
});
test('unused, incorrect, and duplicate rows cannot substitute for missing readings',()=>{
 const q=find('phala','phale'),rows=q.analyses.map(selections);
 assert.equal(assessParsings(q,[...rows,{}]).correct,false);
 const incomplete=assessParsings(q,[{}]);
 assert.equal(incomplete.rows[0].incomplete,true);assert.ok(incomplete.rows[0].fields.every(f=>!f.correct));
 const wrong={case:['genitive'],number:['plural'],gender:['neuter']};
 assert.equal(assessParsings(q,[...rows,wrong]).correct,false);
 assert.equal(assessParsings(q,[rows[0],rows[0]]).matched,1);
 assert.equal(assessParsings(q,[rows[0],rows[0]]).correct,false);
 const dual=find('deva','devābhyām');
 assert.equal(assessParsings(dual,[featureTargets(dual)]).correct,true);
});
test('every indexed form accepts its actual analyses in any order',()=>{
 for(const q of PARSE_QUESTIONS){
  const rows=q.analyses.map(selections).reverse();
  const result=assessParsings(q,rows);
  assert.equal(result.correct,true,q.id);
  assert.equal(result.matched,q.analyses.length,q.id);
 }
});
test('additional parsing controls preserve drafts and invalidate stale grades',()=>{
 const original={case:['genitive'],number:['singular'],gender:['masculine']};
 const a={selected:structuredClone(original),checked:true,passed:true};
 assert.deepEqual(parsingSelections(a),[original]);
 assert.equal(a.checked,false);assert.equal(a.passed,false);
 a.parsings[0].case.push('ablative');assert.deepEqual(a.selected,original);
 toggleAdditionalParsings(a,true);assert.equal(a.parsings.length,2);
 a.parsings[1]={case:['nominative'],number:['plural'],gender:['masculine']};
 addParsing(a);a.parsings[2]={case:['vocative'],number:['plural'],gender:['masculine']};
 const before=structuredClone(a.parsings);
 a.passed=true;a.checked=true;a.revealed=true;
 toggleAdditionalParsings(a,false);assert.equal(a.parsings.length,1);
 assert.equal(a.passed,false);assert.equal(a.checked,false);assert.equal(a.revealed,false);
 toggleAdditionalParsings(a,true);assert.deepEqual(a.parsings,before);
 removeParsing(a,1);assert.equal(a.parsings.length,2);assert.deepEqual(a.parsings[1],before[2]);
 removeParsing(a,0);assert.equal(a.parsings.length,2);
 removeParsing(a,1);assert.equal(a.parsings.length,1);
 toggleAdditionalParsings(a,true);assert.deepEqual(a.parsings[1],{});
});
