import test from 'node:test';
import assert from 'node:assert/strict';
import {NOUNS,PREVERBS,COMPOUNDS,NALA_VOCAB} from '../content.mjs';
import {PARADIGMS,PARSE_QUESTIONS,augment,assessParadigm,assessParse,featureTargets,answersMatch,pendingQueue,reviewCard,resetCards} from '../study.mjs';
import {FLASHCARDS} from '../flashcards.mjs';
import {NALA_VERSES,vocabularyFor} from '../nala.mjs';

test('complete noun paradigms preserve distinct lengths and final s',()=>{
 const deva=PARADIGMS.find(p=>p.id==='n-deva');
 assert.equal(deva.forms.length,8);
 assert.equal(deva.forms[0][0][0],'devas');
 assert.equal(deva.forms[0][2][0],'devās');
 assert.equal(deva.forms[1][2][0],'devān');
 assert.equal(PARADIGMS.find(p=>p.id==='n-kartṛ').forms[1][0][0],'kartāram');
 assert.ok(PARADIGMS.find(p=>p.id==='n-kartṛ').forms[5][0].includes('kartur'));
 assert.equal(PARADIGMS.find(p=>p.id==='n-pitṛ').forms[1][0][0],'pitaram');
 assert.equal(PARADIGMS.find(p=>p.id==='n-mātṛ').forms[1][2][0],'mātṝs');
 assert.equal(NOUNS.find(p=>p.id==='svasṛ').forms[1][2][0],'svasṝs');
});
test('checking a whole table requires all 24 cells, not one correct cell',()=>{
 const p=PARADIGMS.find(p=>p.id==='n-mati');
 assert.equal(assessParadigm(p,[]).correct,0);
 const values=p.forms.flatMap(row=>row.map(a=>a.at(-1)));
 assert.equal(assessParadigm(p,values).complete,true);
 values[14]='';assert.equal(assessParadigm(p,values).complete,false);
 assert.equal(assessParadigm(p,values).correct,23);
});
test('normalization accepts decomposed IAST but preserves vowel length',()=>{
 assert.equal(answersMatch('na\u0304di\u0304',['nādī']),true);
 assert.equal(answersMatch('nadi',['nadī']),false);
 assert.equal(answersMatch('bhava-',['bhava'],true),true);
 assert.equal(answersMatch('',['']),false);
});
test('imperfect augment and all middle dual endings are formed correctly',()=>{
 assert.equal(augment('icch'),'aicch');assert.equal(augment('uṣy'),'auṣy');
 assert.equal(PARADIGMS.find(p=>p.id==='v-iṣ-imperfect-active').forms[2][0][0],'aicchat');
 const imp=PARADIGMS.find(p=>p.id==='v-labh-imperfect-middle');
 assert.equal(imp.forms[1][1][0],'alabhethām');assert.equal(imp.forms[2][1][0],'alabhetām');
 const opt=PARADIGMS.find(p=>p.id==='v-labh-optative-middle');
 assert.equal(opt.forms[1][1][0],'labheyāthām');assert.equal(opt.forms[2][1][0],'labheyātām');
 assert.equal(PARADIGMS.find(p=>p.id==='v-kṛ-passive-optative-passive').forms[2][2][0],'kriyeran');
 assert.equal(PARADIGMS.find(p=>p.id==='v-cur-imperative-active').forms[1][0][0],'coraya');
});
test('checkbox parsing accepts every syncretic case and rejects extra cases',()=>{
 const q=PARSE_QUESTIONS.find(q=>q.lemma==='deva'&&q.form==='devābhyām');
 assert.deepEqual(new Set(featureTargets(q).case),new Set(['instrumental','dative','ablative']));
 const selected={case:['instrumental','dative','ablative'],number:['dual'],gender:['masculine']};
 assert.equal(assessParse(q,selected).correct,true);
 assert.equal(assessParse(q,{...selected,case:['instrumental']}).correct,false);
 assert.equal(assessParse(q,{...selected,case:[...selected.case,'accusative']}).correct,false);
});
test('same form in more than one number retains all its actual analyses',()=>{
 const q=PARSE_QUESTIONS.find(q=>q.lemma==='phala'&&q.form==='phale');
 assert.equal(q.analyses.length,4);
 assert.deepEqual(new Set(featureTargets(q).number),new Set(['singular','dual']));
 const v=PARSE_QUESTIONS.find(q=>q.lemma==='kṛ'&&q.form==='kriyeta');
 assert.deepEqual(v.analyses,[{person:'3',number:'singular',system:'optative',voice:'passive'}]);
});
test('phonetic cards have no lexical examples and every card has a rule on the back',()=>{
 assert.equal(FLASHCARDS.length,55);assert.equal(new Set(FLASHCARDS.map(x=>x.id)).size,55);
 for(const c of FLASHCARDS){assert.ok(c.front.includes('→ ?'));assert.ok(c.back.includes('→'));assert.equal(c.example,undefined);assert.doesNotMatch(c.back,/deva|agni|bhava|e\.g\./);}
});
test('Again keeps cards pending; known cards leave the queue across filters',()=>{
 let d={queue:['a','b','c'],learned:[]};d=reviewCard(d.queue,d.learned,false);
 assert.deepEqual(d.queue,['b','c','a']);assert.deepEqual(d.learned,[]);
 d=reviewCard(d.queue,d.learned,true);assert.deepEqual(d.learned,['b']);assert.deepEqual(d.queue,['c','a']);
 assert.deepEqual(pendingQueue(['a','b','c'],d.learned,d.queue,()=>0),['c','a']);
 d=reviewCard(d.queue,d.learned,true);d=reviewCard(d.queue,d.learned,true);
 assert.deepEqual(d.queue,[]);assert.equal(d.learned.length,3);
 assert.deepEqual(resetCards(['a','c'],d.learned),['b']);
});
test('the complete preverb sheet is present',()=>{
 assert.equal(PREVERBS.filter(x=>x.group==='preverb').length,18);
 assert.equal(PREVERBS.filter(x=>x.group==='prefix').length,3);
 assert.match(PREVERBS.find(x=>x.form==='abhi').meaning,/hostile/);
 assert.match(PREVERBS.find(x=>x.form==='upa').meaning,/friendly/);
});
test('compound labels follow the supplied handout, including alternatives and nested bases',()=>{
 assert.equal(COMPOUNDS.length,75);
 assert.equal(COMPOUNDS.find(x=>x.form==='akṣapriya').type,'tatpurusa');
 assert.equal(COMPOUNDS.find(x=>x.form==='satkāra').type,'tatpurusa');
 assert.equal(COMPOUNDS.find(x=>x.form==='naraśārdūla').type,'karmadharaya');
 assert.equal(COMPOUNDS.find(x=>x.form==='prajākāma').base,'tatpurusa');
 assert.deepEqual(COMPOUNDS.find(x=>x.form==='sakhījana').types,['tatpurusa','karmadharaya']);
 assert.equal(COMPOUNDS.find(x=>x.form==='jātarūpa').type,'bahuvrihi');
});
test('all seven assigned verses and every clickable word have supplied vocabulary',()=>{
 assert.equal(NALA_VERSES.length,7);assert.equal(NALA_VOCAB.length,67);
 assert.ok(NALA_VERSES[3].lines[0].includes('naranārīṇām'));
 for(const v of NALA_VERSES){assert.equal(v.lines.length,2);assert.equal(v.deva.length,2);for(const t of v.lines.flatMap(l=>l.split(' ')))assert.ok(vocabularyFor(t).length,t);}
 assert.equal(vocabularyFor('tathaivāsīd').length,2);
 assert.equal(vocabularyFor('cāprajaḥ').length,2);
 assert.equal(vocabularyFor('toṣayām')[0].meaning.includes('periphrastic perfect'),true);
});

test('vad has active, middle, and handout-based passive paradigms in all four systems',()=>{
 const thirdSingular={present:['vadati','vadate','udyate'],imperfect:['avadat','avadata','audyata'],imperative:['vadatu','vadatām','udyatām'],optative:['vadet','vadeta','udyeta']};
 for(const [system,forms]of Object.entries(thirdSingular))for(const [i,voice]of ['active','middle','passive'].entries()){
  const p=PARADIGMS.find(p=>p.kind==='verb'&&p.lemma==='vad'&&p.system===system&&p.voice===voice);
  assert.ok(p,system+' '+voice);assert.equal(p.forms[2][0][0],forms[i]);
 }
 const q=PARSE_QUESTIONS.find(q=>q.kind==='verb'&&q.lemma==='vad'&&q.form==='vadate');
 assert.deepEqual(q.analyses,[{person:'3',number:'singular',system:'present',voice:'middle'}]);
});

test('every root has all three voices in all four present-system paradigms',()=>{
 const present={vad:['vadati','vadate','udyate'],bhū:['bhavati','bhavate','bhūyate'],gam:['gacchati','gacchate','gamyate'],kṣip:['kṣipati','kṣipate','kṣipyate'],iṣ:['icchati','icchate','iṣyate'],labh:['labhati','labhate','labhyate'],sev:['sevati','sevate','sevyate'],ram:['ramati','ramate','ramyate'],tuṣ:['tuṣyati','tuṣyate','tuṣyate'],div:['dīvyati','dīvyate','dīvyate'],yudh:['yudhyati','yudhyate','yudhyate'],cur:['corayati','corayate','coryate'],nī:['nayati','nayate','nīyate'],kṛ:['karoti','kurute','kriyate'],bandh:['badhnāti','badhnīte','badhyate']};
 const systems=['present','imperfect','imperative','optative'],voices=['active','middle','passive'];
 for(const [root,expected]of Object.entries(present))for(const system of systems)for(const [i,voice]of voices.entries()){
  const matches=PARADIGMS.filter(p=>p.kind==='verb'&&p.lemma===root&&p.system===system&&p.voice===voice);
  assert.equal(matches.length,1,root+' '+system+' '+voice);
  const p=matches[0];assert.equal(p.forms.length,3);for(const row of p.forms){assert.equal(row.length,3);for(const cell of row)assert.ok(cell.length&&cell.every(x=>typeof x==='string'&&x.length));}
  if(system==='present')assert.equal(p.forms[2][0][0],expected[i],root+' '+voice);
 }
 assert.equal(PARADIGMS.filter(p=>p.kind==='verb').length,180);
 assert.equal(new Set(PARADIGMS.map(p=>p.id)).size,PARADIGMS.length);
});
test('passives use their own stems and preserve their vowel lengths',()=>{
 const examples={cur:['coryate','acoryata','coryatām','coryeta'],iṣ:['iṣyate','aiṣyata','iṣyatām','iṣyeta'],div:['dīvyate','adīvyata','dīvyatām','dīvyeta'],nī:['nīyate','anīyata','nīyatām','nīyeta']};
 for(const[root,expected]of Object.entries(examples))for(const[i,system]of ['present','imperfect','imperative','optative'].entries())assert.equal(PARADIGMS.find(p=>p.kind==='verb'&&p.lemma===root&&p.voice==='passive'&&p.system===system).forms[2][0][0],expected[i]);
});
test('kṛ and bandh retain their athematic strong and weak forms',()=>{
 const p=(root,system,voice)=>PARADIGMS.find(p=>p.kind==='verb'&&p.lemma===root&&p.system===system&&p.voice===voice);
 assert.deepEqual(p('kṛ','present','active').forms[0].map(c=>c[0]),['karomi','kurvas','kurmas']);
 assert.equal(p('kṛ','present','middle').forms[1][1][0],'kurvāthe');
 assert.deepEqual(p('kṛ','imperfect','middle').forms[0].map(c=>c[0]),['akurvi','akurvahi','akurmahi']);
 assert.equal(p('kṛ','imperative','active').forms[0][0][0],'karavāṇi');
 assert.equal(p('kṛ','imperative','active').forms[1][0][0],'kuru');
 assert.deepEqual(p('kṛ','optative','middle').forms[0].map(c=>c[0]),['kurvīya','kurvīvahi','kurvīmahi']);
 assert.equal(p('kṛ','optative','active').forms[2][2][0],'kuryus');
 assert.deepEqual(p('bandh','present','active').forms[0].map(c=>c[0]),['badhnāmi','badhnīvas','badhnīmas']);
 assert.equal(p('bandh','present','middle').forms[0][0][0],'badhne');
 assert.equal(p('bandh','present','middle').forms[2][2][0],'badhnate');
 assert.equal(p('bandh','imperfect','middle').forms[0][0][0],'abadhni');
 assert.deepEqual(p('bandh','imperative','active').forms[1][0],['badhāna','badhnīhi']);
 assert.equal(p('bandh','optative','active').forms[0][0][0],'badhnīyām');
 assert.equal(p('bandh','optative','middle').forms[0][0][0],'badhnīya');
});
test('parsing includes every voice and tense when expanded paradigms coincide',()=>{
 const q=PARSE_QUESTIONS.find(q=>q.kind==='verb'&&q.lemma==='yudh'&&q.form==='yudhyate');
 assert.deepEqual(new Set(featureTargets(q).voice),new Set(['middle','passive']));
 assert.equal(assessParse(q,{person:['3'],number:['singular'],system:['present'],voice:['middle','passive']}).correct,true);
 const opt=PARSE_QUESTIONS.find(q=>q.kind==='verb'&&q.lemma==='tuṣ'&&q.form==='tuṣyeta');
 assert.deepEqual(new Set(featureTargets(opt).voice),new Set(['active','middle','passive']));
 const bandh=PARSE_QUESTIONS.find(q=>q.kind==='verb'&&q.lemma==='bandh'&&q.form==='badhnīta');
 assert.deepEqual(new Set(featureTargets(bandh).system),new Set(['imperative','optative']));
 assert.deepEqual(new Set(featureTargets(bandh).voice),new Set(['active','middle']));
});
