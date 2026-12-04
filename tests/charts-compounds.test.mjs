import test from 'node:test';
import assert from 'node:assert/strict';
import {COMPOUNDS,SYSTEMS,VOICE_LABELS} from '../content.mjs';
import {COMPOUNDS as SOURCE_COMPOUNDS} from '../handout-data.mjs';
import {PARADIGMS} from '../study.mjs';
import {endingCharts} from '../verb-endings.mjs';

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
