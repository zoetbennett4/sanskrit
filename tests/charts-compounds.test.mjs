import test from 'node:test';
import assert from 'node:assert/strict';
import {COMPOUNDS,SYSTEMS,VOICE_LABELS} from '../content.mjs';
import {COMPOUNDS as SOURCE_COMPOUNDS} from '../handout-data.mjs';
import {PARADIGMS,assessParadigm} from '../study.mjs';
import {endingCharts,combinedEndingCharts} from '../verb-endings.mjs';
import {endingPracticeParadigm} from '../paradigm-endings.mjs';

const expansion=(form,type)=>COMPOUNDS.find(q=>q.form===form).expansions.find(x=>!type||x.type===type).text;

test('every source compound keeps its identity and has grammar for every accepted analysis',()=>{
 assert.equal(COMPOUNDS.length,75);
 for(const [i,q]of COMPOUNDS.entries()){
  const {expansions,...source}=q;
  assert.deepEqual(source,SOURCE_COMPOUNDS[i]);
  assert.deepEqual(expansions.map(x=>x.type),q.types);
  for(const x of expansions)assert.ok(typeof x.text==='string'&&x.text.trim().includes(' '),q.form);
 }
});
test('expansions show inflected dependencies and agreement instead of joined stems',()=>{
 assert.equal(expansion('nalopākhyāna'),'nalasya upākhyāna-');
 assert.equal(expansion('nareśvara'),'narāṇām īśvara-');
 assert.equal(expansion('aśvakovida'),'aśveṣu kovida-');
 assert.equal(expansion('sarvābharaṇabhūṣita'),'sarvais ābharaṇais bhūṣita-');
 assert.equal(expansion('sakhigaṇāvṛta'),'sakhīnām gaṇena āvṛta-');
 assert.equal(expansion('aṇḍaja'),'aṇḍāt jāta-');
 assert.equal(expansion('sarvābharaṇa'),'sarvāṇi ābharaṇāni');
 assert.equal(expansion('sakhījana','tatpurusa'),'sakhīnām jana-');
 assert.equal(expansion('sakhījana','karmadharaya'),'sakhyas eva janās');
});
test('comparison, action-noun, and negative expansions express the intended relation',()=>{
 const tiger=COMPOUNDS.find(q=>q.form==='naraśārdūla');
 // Professor's Nala examples: karmadhāraya. Cf. the explicit comparison in
 // Sāhitya-kaumudī 10.13: puruṣaḥ śārdūlaḥ iva, not a genitive dependency.
 assert.deepEqual(tiger.types,['karmadharaya']);
 assert.equal(expansion(tiger.form),'naras śārdūlas iva');
 assert.match(tiger.meaning,/man like a tiger/);
 // Hospitality is an action noun, not a finite statement about its agent.
 assert.equal(expansion('satkāra'),'satas karaṇam');
 assert.equal(COMPOUNDS.find(q=>q.form==='satkāra').type,'tatpurusa');
 assert.equal(expansion('anavadya'),'na avadyam');
});
test('possessive expansions identify the outside referent with the right agreement and case',()=>{
 assert.equal(expansion('saṃyatendriya'),'saṃyatāni indriyāṇi yasya saḥ');
 assert.equal(expansion('prajākāma'),'prajāyās kāmas yasya saḥ');
 assert.equal(expansion('āyatalocana'),'āyate locane yasyās sā');
 assert.equal(expansion('hṛcchayāviṣṭacetana'),'hṛcchayena āviṣṭā cetanā yasyās sā');
 assert.equal(expansion('prāptayauvana'),'prāptam yauvanam yayā sā');
 assert.equal(expansion('sabhārya'),'bhāryayā saha vartate');
});
test('endings compare all four systems and all voices once, independently of roots',()=>{
 const charts=endingCharts();
 assert.equal(charts.length,12);
 assert.equal(new Set(charts.map(c=>c.id)).size,12);
 for(const system of SYSTEMS)for(const voice of Object.keys(VOICE_LABELS)){
  const c=charts.find(x=>x.system===system&&x.voice===voice);
  assert.ok(c);assert.equal(c.forms.length,3);
  for(const row of c.forms){assert.equal(row.length,3);for(const cell of row)assert.ok(cell.length&&cell.every(x=>x.startsWith('-')));}
  assert.equal(c.lemma,undefined);
 }
 assert.equal(endingCharts({system:'optative',voice:'passive'}).length,1);
});
test('thematic suffixes reproduce full forms without including a root or the imperfect augment',()=>{
 for(const c of endingCharts()){
  const p=PARADIGMS.find(p=>p.kind==='verb'&&p.lemma==='vad'&&p.system===c.system&&p.voice===c.voice);
  const base=(c.system==='imperfect'?'a':'')+(c.voice==='passive'?'udy':'vad');
  for(const [r,row]of c.forms.entries())for(const [n,cell]of row.entries()){
   // The passive u-initial stem takes the regular au- augment.
   const full=base+cell[0].slice(1);
   assert.ok(p.forms[r][n].includes(full),c.system+' '+c.voice);
  }
 }
});
test('VIII–IX endings remain distinct while passives always use thematic middle suffixes',()=>{
 const athematic=endingCharts({stemType:'athematic'});
 const get=(system,voice)=>athematic.find(c=>c.system===system&&c.voice===voice);
 assert.deepEqual(get('present','active').forms[0],[['-mi'],['-vas'],['-mas']]);
 assert.deepEqual(get('present','middle').forms[1],[['-se'],['-āthe'],['-dhve']]);
 assert.equal(get('optative','active').forms[0][0][0],'-yām');
 assert.equal(get('optative','middle').forms[0][0][0],'-īya');
 assert.deepEqual(get('imperative','active').forms[1][0],['∅ (VIII)','-āna (IX)','-hi (IX)']);
 for(const c of endingCharts({voice:'passive'}))assert.deepEqual(get(c.system,'passive').forms,c.forms);
 assert.equal(get('present','passive').stemLabel,'ya-stems');
});

test('reference comparison combines middle/passive without losing the athematic differences',()=>{
 const charts=combinedEndingCharts();
 assert.equal(charts.length,8);
 for(const system of SYSTEMS){
  const combined=charts.find(c=>c.system===system&&c.voice==='middle-passive');
  assert.deepEqual(combined.forms,endingCharts({system,voice:'middle'})[0].forms);
 }
 const present=combinedEndingCharts({stemType:'athematic',system:'present',voice:'middle-passive'});
 assert.equal(present.length,1);
 assert.deepEqual(present[0].forms[0][0],['-e']);
 assert.deepEqual(present[0].forms[1][0],['-se','-ase']);
 assert.deepEqual(present[0].forms[2][2],['-ate','-ante']);
 assert.equal(combinedEndingCharts({voice:'active'}).length,4);
});
test('endings practice covers every existing model without changing full-form answers',()=>{
 for(const p of PARADIGMS){
  const snapshot=structuredClone(p),short=endingPracticeParadigm(p);
  assert.equal(short.forms.length,p.forms.length);
  assert.notEqual(short.id,p.id);
  for(const row of short.forms)for(const cell of row)assert.ok(cell.length&&cell.every(x=>x==='∅'||x.startsWith('-')));
  assert.equal(assessParadigm(short,short.forms.flatMap(row=>row.map(cell=>cell[0].replace(/^-/u,'')))).complete,true,p.id);
  assert.equal(assessParadigm(short,[]).complete,false);
  assert.deepEqual(p,snapshot);
 }
 const noun=id=>endingPracticeParadigm(PARADIGMS.find(p=>p.id===id));
 assert.deepEqual(noun('n-deva').forms[0],[['-as'],['-au'],['-ās']]);
 assert.deepEqual(noun('n-mati').forms[3][0],['-aye','-yai']);
 assert.deepEqual(noun('n-kartṛ').forms[1][0],['-āram']);
 assert.deepEqual(noun('n-pitṛ').forms[1][0],['-aram']);
 assert.deepEqual(noun('n-vāri').forms[2][0],['-iṇā']);
});
test('suffix checking allows hyphens and zero endings without accepting full forms or blanks',()=>{
 const full=PARADIGMS.find(p=>p.id==='v-kṛ-imperative-active');
 const short=endingPracticeParadigm(full);
 const answers=short.forms.flatMap(row=>row.map(cell=>cell[0]));
 assert.equal(assessParadigm(short,answers).complete,true);
 answers[3]='0';assert.equal(assessParadigm(short,answers).complete,true);
 answers[3]='';assert.equal(assessParadigm(short,answers).complete,false);
 answers[3]='kuru';assert.equal(assessParadigm(short,answers).complete,false);
 assert.equal(assessParadigm(full,short.forms.flatMap(row=>row.map(cell=>cell[0]))).complete,false);
 const bandh=endingPracticeParadigm(PARADIGMS.find(p=>p.id==='v-bandh-imperative-active'));
 assert.deepEqual(bandh.forms[1][0],['-āna','-hi']);
 const passive=endingPracticeParadigm(PARADIGMS.find(p=>p.id==='v-kṛ-passive-present-passive'));
 assert.equal(passive.forms[2][0][0],'-ate');
});
