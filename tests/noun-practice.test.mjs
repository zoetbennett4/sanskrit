import test from 'node:test';
import assert from 'node:assert/strict';
import {PARADIGMS,PARSE_QUESTIONS} from '../study.mjs';
import {NOUN_PRODUCTION_QUESTIONS,nounProductionPool,assessNounProduction,givenNounParsing} from '../noun-practice.mjs';
import {parsingFeatureOptions,assessParsings} from '../parsing.mjs';

const form=(stem,grammaticalCase,number)=>NOUN_PRODUCTION_QUESTIONS.find(q=>q.stem===stem&&q.case===grammaticalCase&&q.number===number);

test('single-form prompts supply stem and gender and retain every source answer',()=>{
 const nouns=PARADIGMS.filter(p=>p.kind==='noun');
 assert.equal(NOUN_PRODUCTION_QUESTIONS.length,nouns.length*24);
 assert.equal(new Set(NOUN_PRODUCTION_QUESTIONS.map(q=>q.id)).size,NOUN_PRODUCTION_QUESTIONS.length);
 for(const p of nouns){
  const questions=NOUN_PRODUCTION_QUESTIONS.filter(q=>q.stem===p.stem);
  assert.equal(questions.length,24,p.stem);
  for(const [i,q]of questions.entries()){
   assert.equal(q.gender,p.gender);assert.equal(q.stem,p.stem);
   assert.deepEqual(q.answers,p.forms[Math.floor(i/3)][i%3]);
   for(const answer of q.answers)assert.equal(assessNounProduction(q,answer),true);
   for(const answer of q.endingAnswers)assert.equal(assessNounProduction(q,answer,true),true);
   assert.equal(assessNounProduction(q,''),false);
   assert.equal(assessNounProduction(q,'',true),false);
  }
 }
});
test('production filters cover the exam models and allow a specific related stem',()=>{
 assert.equal(nounProductionPool().length,14*24);
 const ī=nounProductionPool({type:'ī'});
 assert.equal(ī.length,24);assert.ok(ī.every(q=>q.stem==='nadī'&&q.gender==='feminine'));
 const brother=nounProductionPool({type:'ṛ-kinship',stem:'bhrātṛ'});
 assert.equal(brother.length,24);assert.ok(brother.every(q=>q.gender==='masculine'));
 assert.equal(nounProductionPool({type:'ī',stem:'deva'}).length,0);
});
test('full forms and endings are graded independently with accepted alternatives',()=>{
 const q=form('nadī','instrumental','singular');
 assert.equal(assessNounProduction(q,'nadyā'),true);
 assert.equal(assessNounProduction(q,'yā',true),true);
 assert.equal(assessNounProduction(q,'-yā',true),true);
 assert.equal(assessNounProduction(q,'nadyā',true),false);
 assert.equal(assessNounProduction(q,'yā'),false);
 assert.equal(assessNounProduction(q,'nadya'),false);
 const voc=form('vāri','vocative','singular');
 assert.equal(voc.gender,'neuter');
 assert.equal(assessNounProduction(voc,'vāri'),true);
 assert.equal(assessNounProduction(voc,'vāre'),true);
});
test('noun parsing supplies gender and checks only case and number, preserving ambiguity',()=>{
 const original=PARSE_QUESTIONS.find(q=>q.lemma==='vāri'&&q.form==='vāre');
 const q=givenNounParsing(original);
 assert.equal(q.id,original.id);assert.equal(q.givenGender,'neuter');
 assert.deepEqual(Object.keys(parsingFeatureOptions(q)),['case','number']);
 assert.equal(assessParsings(q,[{case:['vocative'],number:['singular']}]).correct,true);
 const ambiguous=givenNounParsing(PARSE_QUESTIONS.find(q=>q.lemma==='phala'&&q.form==='phale'));
 const rows=[{case:['nominative','accusative','vocative'],number:['dual']},{case:['locative'],number:['singular']}];
 assert.equal(assessParsings(ambiguous,rows).correct,true);
 assert.equal(assessParsings(ambiguous,rows.slice(0,1)).correct,false);
 const verb=PARSE_QUESTIONS.find(q=>q.kind==='verb');
 assert.equal(givenNounParsing(verb),verb);
 assert.deepEqual(Object.keys(parsingFeatureOptions(verb)),['person','number','system','voice']);
});
test('brother shares the father paradigm; sister differs from mother in strong cases',()=>{
 const get=id=>PARADIGMS.find(p=>p.id==='n-'+id);
 const father=get('pitṛ'),brother=get('bhrātṛ');
 assert.deepEqual(brother.forms,father.forms.map(row=>row.map(cell=>cell.map(x=>x.replace(/^pit/u,'bhrāt')))));
 assert.equal(brother.forms[1][0][0],'bhrātaram');
 assert.equal(get('svasṛ').forms[1][0][0],'svasāram');
 assert.equal(get('mātṛ').forms[1][0][0],'mātaram');
 assert.equal(get('svasṛ').forms[0][1][0],'svasārau');
 assert.equal(get('mātṛ').forms[0][1][0],'mātarau');
});
