import {decodeTransfer,mergeProgress} from './progress-transfer.mjs';
import {CASES,CASE_LABELS,NUMBERS,SYSTEMS,SYSTEM_LABELS,VOICE_LABELS,NOUNS,VERB_STEMS,FORMATIONS,STEM_RULES,PASSIVE_NOTATION,COMPOUND_TYPES,COMPOUNDS,NALA_VOCAB} from './content.mjs?v=20261206-compound-review';
import {FLASHCARDS,FLASH_GROUPS,flashDeck} from './flashcards.mjs?v=readable-sandhi-2';
import {PARADIGMS,PARSE_QUESTIONS,assessParadigm,answersMatch,normalizeStem,pendingQueue,reviewCard,resetCards} from './study.mjs?v=20261206-compound-review';
import {parsingSelections,invalidateParsing,toggleAdditionalParsings,addParsing,removeParsing,parsingFeatureOptions,assessParsings} from './parsing.mjs?v=20261206-compound-review';
import {nounProductionPool,assessNounProduction,givenNounParsing} from './noun-practice.mjs?v=20261206-compound-review';
import {NALA_VERSES,vocabularyFor} from './nala.mjs?v=20261206-compound-review';
import {combinedEndingCharts} from './verb-endings.mjs?v=20261206-compound-review';
import {endingPracticeParadigm} from './paradigm-endings.mjs?v=20261206-compound-review';
import {NOUN_EXAM_TYPES,nounTypeLabel,nounOptionLabel,nounMatchesType,orderedNouns,isNounChartModel} from './noun-scope.mjs?v=20261206-exam-nouns';

const $=s=>document.querySelector(s),app=$('#app');
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cap=s=>String(s).charAt(0).toUpperCase()+String(s).slice(1);
const TYPE=Object.fromEntries(COMPOUND_TYPES.map(t=>[t.id,t]));
const NOUN_BY_STEM=Object.fromEntries(NOUNS.map(n=>[n.stem,n]));
const STORAGE='zoe-sanskrit-study-v2';
const defaults={tabs:{sandhi:'cards',paradigms:'fill',roots:'practice',compounds:'cards',nala:'reading'},filters:{sandhi:'all',paradigmKind:'noun',nounType:'all',paradigmDisplay:'full',paradigmModel:'all',verbSystem:'all',verbVoice:'all',parseKind:'noun',parseNounType:'all',parseNounStem:'all',nounExercise:'produce',nounFormDisplay:'full',chartKind:'noun',chartNounType:'all',chartModel:'all',chartSystem:'all',chartVoice:'all',chartEndingVoice:'all',chartDisplay:'full',chartStemType:'thematic',compoundType:'all'},decks:{},attempts:{},nalaScript:'both',nalaScanVersion:0,nalaVerse:'all',nalaDrafts:{}};
let state=structuredClone(defaults),storageOK=true,lastInput=null;
try{const old=JSON.parse(localStorage.getItem(STORAGE)||'null');if(old&&typeof old==='object')state={...state,...old,tabs:{...state.tabs,...old.tabs},filters:{...state.filters,...old.filters}};}catch{storageOK=false;}
const transfer=decodeTransfer(location.hash);
if(transfer){state=mergeProgress(state,transfer.state);history.replaceState(null,'',location.pathname+location.search+'#'+transfer.page);}
if((state.nalaScanVersion||0)<2){state.nalaScript='both';state.nalaScanVersion=2;}
if(!['practice','rules'].includes(state.tabs.roots))state.tabs.roots='practice';
delete state.filters.rootGroup;
delete state.filters.preverbGroup;
delete state.filters.verbGroup;
function save(){try{localStorage.setItem(STORAGE,JSON.stringify(state));}catch{storageOK=false;}$('#storage-status').textContent=storageOK?'Saved in this browser':'Practice works; browser storage unavailable';}
const pages=['sandhi','paradigms','roots','compounds','nala'];
function page(){const p=location.hash.slice(1);return pages.includes(p)?p:'sandhi';}
function btn(text,action,kind=''){return `<button type="button" class="button ${kind}" data-action="${action}">${text}</button>`;}
function tabs(key,options){return `<div class="tabs" role="group" aria-label="${esc(key)} mode">${options.map(([id,label])=>`<button type="button" data-tab="${id}" data-tab-page="${key}" aria-pressed="${state.tabs[key]===id}">${label}</button>`).join('')}</div>`;}
function select(key,label,options){return `<label class="field">${label}<select data-filter="${key}" aria-label="${label}">${options.map(([id,title])=>`<option value="${esc(id)}"${String(state.filters[key])===String(id)?' selected':''}>${esc(title)}</option>`).join('')}</select></label>`;}
function nounTypeSelect(key){return select(key,'Noun type',[['all','All exam types'],...NOUN_EXAM_TYPES.map(t=>[t.id,t.label])]);}
function head(title,key,options){return `<header class="page-head"><div class="page-title"><h1>${title}</h1></div>${tabs(key,options)}</header>`;}
function ensureDeck(key,items){const ids=items.map(x=>x.id);const d=state.decks[key]||{learned:[],queue:[]};d.learned=Array.isArray(d.learned)?d.learned:[];d.queue=pendingQueue(ids,d.learned,Array.isArray(d.queue)?d.queue:[]);state.decks[key]=d;return d;}
function session(key,items){const d=ensureDeck(key,items),ids=new Set(items.map(x=>x.id)),learned=d.learned.filter(id=>ids.has(id)).length;return {key,items,d,learned,q:items.find(x=>x.id===d.queue[0])};}
function progress(s){return `<div class="progress-meta"><span>${s.learned} of ${s.items.length} complete</span><span>${s.d.queue.length} remaining</span></div><progress max="${Math.max(s.items.length,1)}" value="${s.learned}" aria-label="Practice progress"></progress>`;}
function complete(s,what='this set'){return `<section class="empty"><p class="eyebrow">SET COMPLETE</p><h2>All done for this round.</h2><p>You completed ${s.items.length} items in ${what}.</p>${btn('Start this set over','reset','primary')}</section>`;}
function attempt(s){const a=state.attempts[s.key];if(!a||a.id!==s.q?.id)state.attempts[s.key]={id:s.q?.id,values:[],selected:{},value:'',checked:false,passed:false,revealed:false};return state.attempts[s.key];}
function keyboard(){return `<div class="keyboard" aria-label="Insert an IAST character">${['ā','ī','ū','ṛ','ṝ','ṅ','ñ','ṭ','ḍ','ṇ','ś','ṣ','ṃ','ḥ'].map(c=>`<button type="button" data-character="${c}" aria-label="Insert ${c}">${c}</button>`).join('')}</div>`;}
function hint(){return '';}
function links(){return '';}
function notation(){return `<details class="notation"><summary>Sound groups</summary><dl><dt>Voiced sounds</dt><dd>All vowels; g/gh, j/jh, ḍ/ḍh, d/dh, b/bh; the nasals; y, r, l, v and h.</dd><dt>Voiceless sounds</dt><dd>k/kh, c/ch, ṭ/ṭh, t/th, p/ph, ś, ṣ and s.</dd><dt>Nasals</dt><dd>ṅ, ñ, ṇ, n, m.</dd></dl></details>`;}
function sandhiNotes(q){return q.notes?.length?`<div class="sandhi-notes">${q.notes.map(note=>`<p>${esc(note)}</p>`).join('')}</div>`:'';}
function compoundExpansions(q){return q.expansions.map(x=>`<p class="compound-vigraha" lang="sa-Latn">${q.expansions.length>1?`<small>${esc(TYPE[x.type].name)}</small>`:''}${esc(x.text)}${x.explanation?`<small lang="en">${esc(x.explanation)}</small>`:''}</p>`).join('');}

function nounPool(){return PARADIGMS.filter(p=>p.kind===state.filters.paradigmKind&&(state.filters.paradigmModel==='all'||p.lemma===state.filters.paradigmModel)&&(p.kind!=='noun'||nounMatchesType(p,state.filters.nounType))&&(p.kind==='noun'||((state.filters.verbSystem==='all'||p.system===state.filters.verbSystem)&&(state.filters.verbVoice==='all'||p.voice===state.filters.verbVoice))));}
function fillSession(){const endings=state.filters.paradigmDisplay==='endings';const pool=nounPool();return session('paradigms-'+state.filters.paradigmKind+(endings?'-endings':''),endings?pool.map(endingPracticeParadigm):pool);}
function isNounProduction(){return state.filters.parseKind==='noun'&&state.filters.nounExercise==='produce';}
function parsePool(){
 if(isNounProduction())return nounProductionPool({type:state.filters.parseNounType,stem:state.filters.parseNounStem});
 return PARSE_QUESTIONS.filter(q=>(state.filters.parseKind==='all'||q.kind===state.filters.parseKind)&&(state.filters.parseKind!=='noun'||(nounMatchesType(NOUN_BY_STEM[q.lemma],state.filters.parseNounType)&&(state.filters.parseNounStem==='all'||q.lemma===state.filters.parseNounStem)))).map(givenNounParsing);
}
function parseSession(){return session(isNounProduction()?'noun-production-'+state.filters.nounFormDisplay:'parse',parsePool());}
function rootPool(){return FORMATIONS;}
function compoundPool(){return COMPOUNDS.filter(q=>state.filters.compoundType==='all'||q.types.includes(state.filters.compoundType));}
function currentSession(){const p=page(),t=state.tabs[p];if(p==='sandhi')return session('sandhi',flashDeck(state.filters.sandhi));if(p==='paradigms'&&t==='fill')return fillSession();if(p==='paradigms'&&t==='parse')return parseSession();if(p==='roots'&&t==='practice')return session('roots',rootPool());if(p==='compounds'&&t!=='guide')return session('compounds-'+t,compoundPool());if(p==='nala'&&t==='vocabulary')return session('vocabulary',NALA_VOCAB);return null;}
function flash(s,kind){
 if(!s.q)return complete(s);
 const a=attempt(s),q=s.q;
 let face='',label=a.revealed?'ANSWER':'PROMPT';
 if(kind==='sandhi')face=`<div class="sandhi-copy"><span class="sandhi-rule">${esc(a.revealed?q.back:q.front)}</span>${a.revealed?sandhiNotes(q):''}</div>`;
 if(kind==='preverb')face=`<span class="${a.revealed?'meaning':'word'}">${esc(a.revealed?q.meaning:q.form)}</span>`;
 if(kind==='vocabulary')face=`<span class="${a.revealed?'meaning':'word'}">${esc(a.revealed?q.meaning:q.term)}</span>`;
 if(kind==='compound')face=a.revealed?`<div><span class="meaning">${q.types.map(x=>esc(TYPE[x].name)).join(' / ')}</span>${compoundExpansions(q)}${q.base?`<p class="tiny">Underlying base: ${TYPE[q.base].name}</p>`:''}</div>`:`<div><span class="word">${esc(q.form)}-</span><p class="compound-meaning">${esc(q.meaning)}</p></div>`;
 return `${progress(s)}<section class="panel"><div class="panel-head"><p class="eyebrow">${kind==='compound'?`NALA · ${esc(q.location)}`:kind==='sandhi'?FLASH_GROUPS[q.group]:kind==='preverb'?q.group.toUpperCase():'YOUR VOCABULARY HANDOUT'}</p><span class="tag">${label}</span></div><button type="button" class="flash-face" data-action="flip" aria-pressed="${a.revealed}">${face}</button><div class="actions">${a.revealed?btn('Again · 1','again')+btn('Got it · 2','got','primary push'):btn('Reveal answer','flip','primary')}${btn('Skip for now →','skip','subtle push')}</div></section><div class="under-panel">${btn('Start this set over','reset','subtle')}</div>`;
}
function renderSandhi(){
 const s=session('sandhi',flashDeck(state.filters.sandhi));
 return head('Sandhi rules','sandhi',[['cards','Flashcards'],['rules','All rules']])+`<div class="toolbar">${select('sandhi','Rule group',Object.entries(FLASH_GROUPS))}</div>`+(state.tabs.sandhi==='rules'?`<div class="table-scroll"><table class="rule-table"><thead><tr><th>Rule</th></tr></thead><tbody>${s.items.map(q=>`<tr><td>${esc(q.back)}${sandhiNotes(q)}</td></tr>`).join('')}</tbody></table></div>`:flash(s,'sandhi'))+notation();
}
function verbModelOptions(voice){
 const models=VERB_STEMS.filter(v=>voice==='all'||v.voices.includes(voice));
 return [...new Set(models.map(v=>v.root))].map(root=>[root,`√${root} · ${[...new Set(models.filter(v=>v.root===root).map(v=>v.stemLabel||v.stem+'-'))].join(' / ')}`]);
}
function normalizeVerbModel(key,options){
 const value=state.filters[key];if(value==='all')return;
 const root=VERB_STEMS.find(v=>v.stem===value)?.root||value;
 state.filters[key]=options.some(([id])=>id===root)?root:'all';
}
function renderFill(){
 const kind=state.filters.paradigmKind;
 const stems=kind==='noun'?orderedNouns(NOUNS).filter(n=>nounMatchesType(n,state.filters.nounType)).map(n=>[n.stem,nounOptionLabel(n)]):verbModelOptions(state.filters.verbVoice);
 if(kind==='verb')normalizeVerbModel('paradigmModel',stems);
 if(state.filters.paradigmModel!=='all'&&!stems.some(([id])=>id===state.filters.paradigmModel))state.filters.paradigmModel='all';
 const s=fillSession();
 let toolbar=`<div class="toolbar">${select('paradigmKind','Practice',[['noun','Nouns'],['verb','Verbs']])}${select('paradigmDisplay','Display',[['full','Full forms'],['endings','Endings only']])}`;
 if(kind==='noun')toolbar+=nounTypeSelect('nounType');
 if(kind==='verb')toolbar+=select('verbVoice','Voice',[['all','All voices'],...Object.entries(VOICE_LABELS)]);
 toolbar+=select('paradigmModel',kind==='noun'?'Stem':'Root',[['all',kind==='noun'?'Random stem':'Random root'],...stems]);
 if(kind==='verb')toolbar+=select('verbSystem','Tense / mood',[['all','All four'],...SYSTEMS.map(x=>[x,SYSTEM_LABELS[x]])]);
 toolbar+='</div>';
 if(!s.items.length)return toolbar+`<section class="empty"><h2>No matching paradigms.</h2><p>Choose another voice, tense, or stem.</p>${btn('Clear filters','clear-filters','primary')}</section>`;
 if(!s.q)return toolbar+complete(s,'these paradigms');
 const p=s.q,a=attempt(s),assessment=a.checked?assessParadigm(p,a.values):null;
 const title=p.stemLabel||`${p.stem}-`;
 const description=kind==='noun'?`${nounTypeLabel(p)} · ${p.gender} · ${p.meaning}`:`√${p.lemma} · ${SYSTEM_LABELS[p.system]} · ${VOICE_LABELS[p.voice]}${p.usage?' · '+p.usage:''}`;
 const rows=kind==='noun'?CASE_LABELS:['1st person','2nd person','3rd person'];
 return toolbar+progress(s)+`<section class="panel paradigm-panel"><div class="panel-head"><p class="eyebrow">${p.endingsOnly?'FILL THE ENDINGS':'FILL THE WHOLE PARADIGM'}</p><span class="tag">${p.forms.length*3} ${p.endingsOnly?'ENDINGS':'FORMS'}</span></div><p class="lemma-line">${esc(title)}</p><p class="lemma-info">${esc(description)}</p>${p.endingsOnly?`<p class="lemma-info"> · ${esc(p.endingHint)} Hyphen optional.${p.forms.flat(2).includes('∅')?' 0 = no ending.':''}</p>`:''}<table class="paradigm"><thead><tr><th scope="col">${kind==='noun'?'Case':'Person'}</th>${NUMBERS.map(x=>`<th scope="col">${cap(x)}</th>`).join('')}</tr></thead><tbody>${p.forms.map((row,r)=>`<tr><th scope="row">${rows[r]}</th>${row.map((valid,c)=>{const i=r*3+c,mark=assessment?.cells[i];return `<td><input type="text" data-paradigm-cell="${i}" aria-label="${rows[r]}, ${NUMBERS[c]}" value="${esc(a.values[i]||'')}" class="${mark?(mark.correct?'correct':'wrong'):''}" spellcheck="false" autocomplete="off" autocapitalize="none" aria-invalid="${mark&&!mark.correct?'true':'false'}">${a.revealed?`<span class="cell-answer">${esc(valid.join(' / '))}</span>`:''}</td>`;}).join('')}</tr>`).join('')}</tbody></table>${keyboard()}${assessment?`<div class="feedback ${assessment.complete?'good':'bad'}" role="status">${assessment.correct} / ${assessment.total} correct.${assessment.complete?' Whole paradigm complete.':' Correct the highlighted cells and check again.'}</div>`:''}<div class="actions">${btn(a.passed||a.revealed?'Next paradigm →':p.endingsOnly?'Check endings':'Check whole paradigm','check','primary')}${a.checked||a.revealed?btn('Try again','retry-paradigm'):''}${btn('Show answers','reveal','subtle')}${btn('Skip →','skip','subtle push')}</div>${hint()}</section><div class="under-panel">${btn('New round','reset','subtle')}</div>`;
}
function featureLabel(key,value){if(key==='system')return SYSTEM_LABELS[value];if(key==='person')return {'1':'1st','2':'2nd','3':'3rd'}[value];return cap(value);}
function renderNounProduction(s,toolbar){
 const q=s.q,a=attempt(s),endings=state.filters.nounFormDisplay==='endings',answers=endings?q.endingAnswers:q.answers;
 return toolbar+progress(s)+`<section class="panel"><div class="panel-head"><p class="eyebrow">FORM THE NOUN</p><span class="tag">${endings?'ENDING':'FULL FORM'}</span></div><p class="parse-form">${esc(q.stem)}-</p><p class="parse-stem">${esc(nounTypeLabel(q))} · ${esc(cap(q.gender))}</p><p class="noun-form-target">${esc(cap(q.case))} · ${esc(cap(q.number))}</p><label class="sr-only" for="single-answer">${endings?'Noun ending':'Inflected noun form'}</label><input id="single-answer" class="single-input ${a.checked?(a.passed?'correct':'wrong'):''}" type="text" data-single-answer value="${esc(a.value)}" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="${endings?'Type the ending':'Type the inflected form'}">${endings?`<p class="center-note">${esc(q.endingHint)} Hyphen optional.</p>`:''}${keyboard()}${a.checked?`<div class="feedback ${a.passed?'good':'bad'}" role="status">${a.passed?'Correct.':'Not quite. Check the case, number, and vowel length.'}</div>`:''}${a.revealed?`<div class="feedback"><span class="serif">${esc(answers.join(' / '))}</span></div>`:''}<div class="actions">${btn(a.passed||a.revealed?'Next form →':endings?'Check ending':'Check form','check','primary')}${a.checked||a.revealed?btn('Try again','retry-noun-form'):''}${btn('Show answer','reveal','subtle')}${btn('Skip →','skip','subtle push')}</div></section><div class="under-panel">${btn('New round','reset','subtle')}</div>`;
}
function parsingBlock(q,selected,index,result){
 return `<section class="parsing-entry" aria-labelledby="parsing-title-${index}"><div class="parsing-heading"><h2 id="parsing-title-${index}">Parsing ${index+1}</h2>${index?`<button type="button" class="button subtle" data-action="remove-parsing-${index}" aria-label="Remove parsing ${index+1}">Remove</button>`:''}</div><div class="feature-grid">${Object.entries(parsingFeatureOptions(q)).map(([key,options])=>{
  const field=result?.fields.find(f=>f.key===key);
  return `<fieldset class="${field?(field.correct?'correct':'wrong'):''}"><legend>${key==='system'?'Tense / mood':cap(key)}</legend><div class="check-options">${options.map((value,j)=>`<label><input id="parsing-${index}-${key}-${j}" type="checkbox" data-feature="${key}" data-parsing-index="${index}" value="${value}"${(selected[key]||[]).includes(value)?' checked':''}>${featureLabel(key,value)}</label>`).join('')}</div></fieldset>`;
 }).join('')}</div></section>`;
}
function renderParse(){
 const noun=state.filters.parseKind==='noun',production=isNounProduction();
 const models=orderedNouns(NOUNS).filter(n=>nounMatchesType(n,state.filters.parseNounType));
 if(noun&&state.filters.parseNounStem!=='all'&&!models.some(n=>n.stem===state.filters.parseNounStem))state.filters.parseNounStem='all';
 let toolbar=`<div class="toolbar">${select('parseKind','Forms',[['all','Nouns and verbs'],['noun','Nouns'],['verb','Verbs']])}`;
 if(noun)toolbar+=select('nounExercise','Noun exercise',[['produce','Produce forms'],['parse','Parse forms']])+nounTypeSelect('parseNounType')+select('parseNounStem','Stem',[['all',production?'All patterns':'All stems'],...models.map(n=>[n.stem,nounOptionLabel(n)])]);
 if(production)toolbar+=select('nounFormDisplay','Answer',[['full','Full form'],['endings','Ending only']]);
 toolbar+='</div>';
 const s=parseSession();
 if(!s.q)return toolbar+complete(s,production?'these noun forms':'parsing');
 if(production)return renderNounProduction(s,toolbar);
 const q=s.q,a=attempt(s),selections=parsingSelections(a),result=a.checked?assessParsings(q,selections):null;
 const feedback=!result?'':result.correct?'All valid parsings identified.':result.rows.some(r=>r.incomplete)?'Complete each parsing, or remove an unused one.':result.rows.some(r=>r.invalid)?'Some combinations do not match this form. Keep distinct readings in separate parsings.':'These parsings are valid. Add another parsing for the remaining reading(s).';
 return toolbar+progress(s)+`<section class="panel"><div class="panel-head"><p class="eyebrow">RANDOM FORM PARSING</p><span class="tag">${q.kind.toUpperCase()}</span></div><p class="parse-form">${esc(q.form)}</p><p class="parse-stem">${q.kind==='noun'?'Stem':'Root'}: ${q.kind==='noun'?'':'√'}${esc(q.lemma)}${q.kind==='noun'?'-':''}${q.givenGender?' · '+esc(cap(q.givenGender)):''}</p>${parsingBlock(q,selections[0],0,result?.rows[0])}<label class="additional-parsing"><input type="checkbox" data-extra-parsings${selections.length>1?' checked':''}>Add another parsing</label>${selections.slice(1).map((selected,i)=>parsingBlock(q,selected,i+1,result?.rows[i+1])).join('')}${selections.length>1?btn('Add another parsing','add-parsing','small'):''}${result?`<div class="feedback ${result.correct?'good':'bad'}" role="status">${esc(feedback)}${result.correct?'':`<p>${result.matched} / ${result.total} parsings identified.</p>`}</div>`:''}${a.revealed?`<div class="feedback">${q.analyses.map((x,i)=>`<p>${i+1}. ${Object.entries(x).filter(([k])=>k!=='gender'||!q.givenGender).map(([k,v])=>featureLabel(k,v)).join(' · ')}</p>`).join('')}</div>`:''}<div class="actions">${btn(a.passed||a.revealed?'Next form →':'Check parsing','check','primary')}${btn('Show analyses','reveal','subtle')}${btn('Skip →','skip','subtle push')}</div>${hint()}</section><div class="under-panel">${btn('New round','reset','subtle')}</div>`;
}
function renderCharts(){
 const kind=state.filters.chartKind;
 const endings=kind==='verb'&&state.filters.chartDisplay==='endings';
 const pool=kind==='noun'?orderedNouns(PARADIGMS.filter(p=>p.kind==='noun'&&nounMatchesType(p,state.filters.chartNounType))):PARADIGMS.filter(p=>p.kind==='verb');
 const models=kind==='noun'?pool.map(n=>[n.stem,nounOptionLabel(n)]):verbModelOptions(state.filters.chartVoice);
 if(kind==='verb'&&!endings)normalizeVerbModel('chartModel',models);
 if(!endings&&state.filters.chartModel!=='all'&&!models.some(([id])=>id===state.filters.chartModel))state.filters.chartModel='all';
 let toolbar=`<div class="toolbar">${select('chartKind','Forms',[['noun','Nouns'],['verb','Verbs']])}`;
 if(kind==='noun')toolbar+=nounTypeSelect('chartNounType');
 if(kind==='verb')toolbar+=select('chartDisplay','Display',[['full','Full forms'],['endings','Endings only']]);
 if(endings)toolbar+=select('chartStemType','Stem type',[['thematic','a-stems'],['athematic','Classes VIII–IX']]);
 if(kind==='verb')toolbar+=endings?select('chartEndingVoice','Voice',[['all','All voices'],['active','Active'],['middle-passive','Middle / passive']]):select('chartVoice','Voice',[['all','All voices'],...Object.entries(VOICE_LABELS)]);
 if(!endings)toolbar+=select('chartModel',kind==='noun'?'Stem':'Root',[['all',kind==='noun'?'All patterns':'All roots'],...models]);
 if(kind==='verb')toolbar+=select('chartSystem','Tense / mood',[['all','All four'],...SYSTEMS.map(x=>[x,SYSTEM_LABELS[x]])]);
 toolbar+='</div>';
 const charts=endings?combinedEndingCharts({stemType:state.filters.chartStemType,system:state.filters.chartSystem,voice:state.filters.chartEndingVoice}):pool.filter(p=>((state.filters.chartModel==='all'&&(kind!=='noun'||isNounChartModel(p)))||(kind==='noun'?p.stem:p.lemma)===state.filters.chartModel)&&(kind==='noun'||((state.filters.chartSystem==='all'||p.system===state.filters.chartSystem)&&(state.filters.chartVoice==='all'||p.voice===state.filters.chartVoice))));
 if(!charts.length)return toolbar+`<section class="empty"><h2>No matching charts.</h2>${btn('Clear filters','clear-chart-filters','primary')}</section>`;
 return toolbar+(endings?'<p class="tiny">Stem/mood vowels included; imperfect augment omitted.</p>':'')+`<div class="chart-grid">${charts.map(p=>{
  const rows=kind==='noun'?CASE_LABELS:['1st person','2nd person','3rd person'];
  const description=endings?p.stemLabel:kind==='noun'?`${nounTypeLabel(p)} · ${p.gender} · ${p.meaning}`:`√${p.lemma} · ${SYSTEM_LABELS[p.system]} · ${VOICE_LABELS[p.voice]}${p.usage?' · '+p.usage:''}`;
  const title=endings?`${SYSTEM_LABELS[p.system]} · ${p.voiceLabel||VOICE_LABELS[p.voice]}`:p.stemLabel||p.stem+'-';
  return `<section class="paradigm-chart"><h2 id="chart-${esc(p.id)}">${esc(title)}</h2><p class="chart-meta">${esc(description)}</p><div class="chart-scroll"><table class="chart-table" aria-labelledby="chart-${esc(p.id)}"><thead><tr><th scope="col">${kind==='noun'?'Case':'Person'}</th>${NUMBERS.map(x=>`<th scope="col">${cap(x)}</th>`).join('')}</tr></thead><tbody>${p.forms.map((row,r)=>`<tr><th scope="row">${rows[r]}</th>${row.map(valid=>`<td>${esc([...new Set(valid)].join(' / '))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${p.note?`<p class="tiny">${esc(p.note)}</p>`:''}</section>`;
 }).join('')}</div>`;
}
function renderParadigms(){return head('Paradigms','paradigms',[['fill','Whole paradigms'],['parse','Random practice'],['charts','Charts']])+(state.tabs.paradigms==='charts'?renderCharts():state.tabs.paradigms==='parse'?renderParse():renderFill());}

function renderRoots(){
 const html=head('Passive formation','roots',[['practice','Root → passive'],['rules','Rules']]);
 if(state.tabs.roots==='rules'){
  return html+`<p class="tiny">Root form + ya + middle ending.</p><div class="table-scroll"><table class="rule-table"><thead><tr><th>Root type</th><th>Formation rule</th><th>Example</th></tr></thead><tbody>${STEM_RULES.map(x=>`<tr><td>${esc(x.label)}</td><td>${esc(x.rule)}</td><td>${esc(x.example)}</td></tr>`).join('')}</tbody></table></div><details class="notation"><summary>Root-shape notation</summary><dl>${PASSIVE_NOTATION.map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl></details>`;
 }
 const s=session('roots',rootPool());if(!s.q)return html+complete(s,'passive stems');const q=s.q,a=attempt(s);
 return html+progress(s)+`<section class="panel"><div class="panel-head"><p class="eyebrow">PASSIVE STEM</p><span class="tag">${esc(q.label)}</span></div><div class="root-prompt">√${esc(q.root)}</div><p class="center-note">Include the stem-final vowel.</p><label class="sr-only" for="single-answer">Passive stem</label><input id="single-answer" class="single-input" type="text" data-single-answer value="${esc(a.value)}" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Type the passive stem">${keyboard()}${a.checked?`<div class="feedback ${a.passed?'good':'bad'}" role="status">${a.passed?'Correct passive stem.':'Not quite. Check the root change and -ya-.'}${a.passed?`<p class="serif">${esc(q.rule)}</p>`:''}</div>`:''}${a.revealed?`<div class="feedback"><span class="serif">√${esc(q.root)} → ${esc(q.answers.map(x=>x+'-').join(' / '))}</span><p>${esc(q.rule)}</p></div>`:''}<div class="actions">${btn(a.passed||a.revealed?'Next root →':'Check passive stem','check','primary')}${btn('Show answer','reveal','subtle')}${btn('Skip →','skip','subtle push')}</div></section><div class="under-panel">${btn('New round','reset','subtle')}</div>`;
}

function renderCompoundGuide(){return `<div class="note-block"><strong>Three families:</strong> copulative, determinative, and possessive. Determinatives divide into dependent tatpuruṣas and descriptive karmadhārayas.</div><div class="guide-grid">${COMPOUND_TYPES.map(t=>`<article class="guide-card"><span class="family">${t.family}</span><h2>${t.name}</h2><div class="relation">${esc(t.relation)}</div><p>${esc(t.formation)}</p><div class="example">${esc(t.example)}<p>${esc(t.meaning)}</p></div></article>`).join('')}</div><h2 class="section-title">Build, then interpret</h2><div class="note-block"><strong>1.</strong> Combine the member stems and apply sandhi.<br/><strong>2.</strong> Inflect the whole compound. Usually only the last member takes the external case ending.<br/><strong>3.</strong> Decide whether the compound names its final head or describes an outside possessor. Classical stem shapes alone do not identify the type.<br/><br/>A bahuvrīhi can be based on a determinative: <span class="serif">saṃyata-indriya-</span> has a karmadhāraya base; <span class="serif">prajā-kāma-</span> has a tatpuruṣa base.<br/><br/>For nested compounds, start at the end and work backwards: <span class="serif">manu-ja-indra-</span>; <span class="serif">jarā-maraṇa-mokṣa-</span>, “freedom from old age and death,” has a dvandva inside a tatpuruṣa.</div><h2 class="section-title">Nala examples</h2><p class="tiny">Types follow your handout. Expansions are model answers, shown before external sandhi; a final hyphen marks a headword stem.</p><input class="search" type="search" data-search="compounds" placeholder="Find a compound, meaning, or type" aria-label="Search compound examples"><div class="table-scroll" style="margin-top:15px"><table class="rule-table"><thead><tr><th>Compound</th><th>Meaning and type</th><th>Expanded grammar</th></tr></thead><tbody id="compound-reference">${compoundRows(COMPOUNDS)}</tbody></table></div>`;}
function compoundRows(list){return list.map(q=>`<tr><td>${esc(q.form)}-<small>${esc(q.parts.join(' + '))}</small></td><td>${esc(q.meaning)}<small>${q.types.map(x=>TYPE[x].name).join(' / ')} · Nala ${esc(q.location)}${q.base?` · base: ${TYPE[q.base].name}`:''}</small></td><td>${compoundExpansions(q)}</td></tr>`).join('');}
function renderCompounds(){
 let html=head('Compound formation','compounds',[['cards','Flashcards'],['classify','Classify'],['build','Build'],['guide','Formation guide']]);
 if(state.tabs.compounds==='guide')return html+renderCompoundGuide()+compoundLinks();
 html+=`<div class="toolbar">${select('compoundType','Compound type',[['all','All types'],...COMPOUND_TYPES.map(t=>[t.id,t.name])])}</div>`;
 const s=session('compounds-'+state.tabs.compounds,compoundPool());
 if(state.tabs.compounds==='cards')return html+flash(s,'compound')+compoundLinks();
 if(!s.q)return html+complete(s,'compounds')+compoundLinks();
 const q=s.q,a=attempt(s),build=state.tabs.compounds==='build';
 return html+progress(s)+`<section class="panel"><div class="panel-head"><p class="eyebrow">${build?'FORM THE COMPOUND':'IDENTIFY THE COMPOUND'}</p><span class="tag">NALA ${esc(q.location)}</span></div><p class="compound-prompt">${esc(build?q.parts.join(' + '):q.form+'-')}</p><p class="compound-meaning">${esc(q.meaning)}</p>${build?`<label class="sr-only" for="single-answer">Completed compound stem</label><input id="single-answer" class="single-input" type="text" data-single-answer value="${esc(a.value)}" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Type the compound stem">${keyboard()}<p class="tiny">Stem only; final hyphen optional.</p>`:`<div class="type-options">${COMPOUND_TYPES.map(t=>`<label class="type-option"><input type="radio" name="compound-type" data-compound-type value="${t.id}"${a.value===t.id?' checked':''}><span><strong>${t.name}</strong><small>${t.family}</small></span></label>`).join('')}</div>`}${a.checked?`<div class="feedback ${a.passed?'good':'bad'}" role="status">${a.passed?'Correct.':build?'Not quite. Check the join and any change to the final member.':'That type does not match the meaning given in your handout.'}</div>`:''}${a.revealed||a.passed?`<div class="feedback"><p class="serif">${esc(q.form)}- · ${q.types.map(x=>TYPE[x].name).join(' / ')}</p>${compoundExpansions(q)}${q.base?`<p class="tiny">Underlying base: ${esc(TYPE[q.base].name)}</p>`:''}</div>`:''}<div class="actions">${btn(a.passed||a.revealed?'Next compound →':'Check answer','check','primary')}${btn('Show answer','reveal','subtle')}${btn('Skip →','skip','subtle push')}</div>${hint()}</section><div class="under-panel">${btn('New round','reset','subtle')}</div>`+compoundLinks();
}
function compoundLinks(){return links([['Compound formation handout','sources/compounds.pdf'],['Nala compound examples','sources/nala-compounds.pdf']]);}

function glossaryRows(list){return list.map(v=>`<article class="gloss-entry"><h3>${esc(v.term)}</h3><p>${esc(v.meaning)}</p></article>`).join('');}
function renderNala(){
 let html=head('Nala 1–7','nala',[['reading','Reading'],['vocabulary','Vocabulary cards'],['glossary','Vocabulary list']]);
 if(state.tabs.nala==='vocabulary')return html+flash(session('vocabulary',NALA_VOCAB),'vocabulary')+nalaLinks();
 if(state.tabs.nala==='glossary')return html+`<input type="search" class="search" data-search="vocabulary" placeholder="Find a form or meaning" aria-label="Search Nala vocabulary"><div id="vocabulary-list" class="gloss-list" style="margin-top:20px">${glossaryRows(NALA_VOCAB)}</div>`+nalaLinks();
 html+=`<div class="verse-toolbar"><label class="field">Verse<select id="nala-verse" aria-label="Nala verse"><option value="all">All seven verses</option>${NALA_VERSES.map(v=>`<option value="${v.n}"${String(state.nalaVerse)===String(v.n)?' selected':''}>Verse ${v.n}</option>`).join('')}</select></label><label class="field">Display<select id="nala-script" aria-label="Reading display">${[['both','Devanagari + IAST'],['scan','Devanagari only'],['iast','IAST only']].map(([v,l])=>`<option value="${v}"${state.nalaScript===v?' selected':''}>${l}</option>`).join('')}</select></label></div>`;
 html+=NALA_VERSES.filter(v=>state.nalaVerse==='all'||String(v.n)===String(state.nalaVerse)).map(v=>`<article class="verse" id="verse-${v.n}"><div class="verse-top"><span class="verse-number">${String(v.n).padStart(2,'0')}</span><span class="tag">NALA I.${v.n}</span></div>${state.nalaScript!=='iast'?`<img class="verse-scan" src="images/nala/verse-${v.n}.webp" alt="${esc(v.deva.join(' '))}" lang="sa" width="1240" height="232" decoding="async">`:''}${state.nalaScript!=='scan'?`<div class="iast" lang="sa-Latn">${v.lines.map(line=>line.split(' ').map(t=>`<button type="button" class="word-button" data-vocab-word="${esc(t)}" aria-label="Vocabulary for ${esc(t)}">${esc(t)}</button>`).join(' ')).join('<br>')}</div>`:`<div class="verse-vocab">${btn('Vocabulary for this verse','verse-vocab-'+v.n,'subtle')}</div>`}<details class="translation-practice"><summary>Translation</summary><label class="sr-only" for="translation-${v.n}">Your translation of verse ${v.n}</label><textarea id="translation-${v.n}" data-translation="${v.n}" placeholder="Your translation…">${esc(state.nalaDrafts[v.n]||'')}</textarea><details><summary>Suggested translation</summary><p class="model-translation">${esc(v.translation)}</p></details></details></article>`).join('');
 return html+nalaLinks();
}
function nalaLinks(){return links([['Assigned Nala reading','sources/nala-reading.pdf'],['Vocabulary prep sheet','sources/nala-vocabulary.pdf'],['Devanāgarī writing reference','sources/devanagari-writing.pdf']]);}

function render(focus=false){
 document.querySelectorAll('[data-page]').forEach(x=>{if(x.dataset.page===page())x.setAttribute('aria-current','page');else x.removeAttribute('aria-current');});
 app.innerHTML=({sandhi:renderSandhi,paradigms:renderParadigms,roots:renderRoots,compounds:renderCompounds,nala:renderNala})[page()]();
 const restart=app.querySelector('.under-panel [data-action=reset]');
 if(restart){restart.textContent='↻';restart.className='round-reset';restart.setAttribute('aria-label','Restart this set');restart.title='Restart this set';app.querySelector('.page-title').append(restart);app.querySelector('.under-panel').remove();}
 document.title=({sandhi:'Sandhi rules',paradigms:'Paradigms',roots:'Passive formation',compounds:'Compounds',nala:'Nala 1–7'})[page()]+' · Sanskrit study';
 save();
 if(focus){const first=app.querySelector('input[type=text]');if(first){first.focus({preventScroll:true});lastInput=first;}}
}
function advance(correct=false){const s=currentSession();if(!s?.q)return;Object.assign(s.d,reviewCard(s.d.queue,s.d.learned,correct));delete state.attempts[s.key];render(true);}
function check(){
 const s=currentSession();if(!s?.q)return;const a=attempt(s);if(a.passed||a.revealed)return advance(a.passed);
 a.checked=true;
 if(page()==='paradigms'&&state.tabs.paradigms==='fill')a.passed=assessParadigm(s.q,a.values).complete;
 else if(page()==='paradigms'&&s.q.exercise==='produce')a.passed=assessNounProduction(s.q,a.value,state.filters.nounFormDisplay==='endings');
 else if(page()==='paradigms')a.passed=assessParsings(s.q,parsingSelections(a)).correct;
 else if(page()==='roots')a.passed=answersMatch(a.value,s.q.answers,true);
 else if(page()==='compounds')a.passed=state.tabs.compounds==='build'?answersMatch(a.value,[s.q.form],true):s.q.types.includes(a.value);
 render();
 const wrong=app.querySelector('input.wrong, fieldset.wrong input');if(wrong){wrong.focus({preventScroll:true});lastInput=wrong;}else if(!a.passed){const one=$('#single-answer');one?.focus({preventScroll:true});lastInput=one;}
}
function isFlash(){return (page()==='sandhi'&&state.tabs.sandhi==='cards')||(page()==='compounds'&&state.tabs.compounds==='cards')||(page()==='nala'&&state.tabs.nala==='vocabulary');}
function flip(){const s=currentSession();if(!s?.q)return;const a=attempt(s);a.revealed=!a.revealed;render();}
function reset(){const s=currentSession();if(!s)return;const ids=s.items.map(x=>x.id);s.d.learned=resetCards(ids,s.d.learned);s.d.queue=[];delete state.attempts[s.key];render(true);}
function retryParadigm(){if(page()!=='paradigms'||state.tabs.paradigms!=='fill')return;const s=currentSession();if(!s?.q)return;delete state.attempts[s.key];render(true);}
function showGloss(entries,title='Vocabulary'){$('#vocab-title').textContent=title;$('#vocab-content').innerHTML=glossaryRows(entries);$('#vocab-dialog').showModal();}
app.addEventListener('click',e=>{
 const tab=e.target.closest('[data-tab]');if(tab){state.tabs[tab.dataset.tabPage]=tab.dataset.tab;render();return;}
 const character=e.target.closest('[data-character]');if(character){const input=lastInput?.isConnected?lastInput:app.querySelector('input[type=text]');if(input&&typeof input.setRangeText==='function'){input.focus({preventScroll:true});input.setRangeText(character.dataset.character,input.selectionStart,input.selectionEnd,'end');input.dispatchEvent(new Event('input',{bubbles:true}));}return;}
 const word=e.target.closest('[data-vocab-word]');if(word){showGloss(vocabularyFor(word.dataset.vocabWord),word.dataset.vocabWord);return;}
 const button=e.target.closest('[data-action]');if(!button)return;const action=button.dataset.action;
 if(action.startsWith('verse-vocab-')){const n=Number(action.split('-').at(-1)),v=NALA_VERSES.find(x=>x.n===n);const unique=[...new Map(v.lines.flatMap(l=>l.split(' ').flatMap(vocabularyFor)).map(x=>[x.id,x])).values()];showGloss(unique,`Verse ${n} vocabulary`);return;}
 if(page()==='paradigms'&&state.tabs.paradigms==='parse'&&(action==='add-parsing'||action.startsWith('remove-parsing-'))){const s=currentSession();if(s?.q){const a=attempt(s);action==='add-parsing'?addParsing(a):removeParsing(a,Number(action.slice('remove-parsing-'.length)));render();}return;}
 if(action==='flip')flip();if(action==='got')advance(true);if(action==='again'||action==='skip')advance(false);if(action==='reset')reset();if(action==='check')check();if(action==='retry-paradigm')retryParadigm();if(action==='retry-noun-form'){const s=currentSession();if(s?.q?.exercise==='produce'){delete state.attempts[s.key];render(true);}}
 if(action==='reveal'){const s=currentSession();if(s?.q){attempt(s).revealed=true;render();}}
 if(action==='clear-filters'){state.filters.paradigmModel='all';state.filters.nounType='all';state.filters.verbSystem='all';state.filters.verbVoice='all';render();}
 if(action==='clear-chart-filters'){state.filters.chartModel='all';state.filters.chartNounType='all';state.filters.chartSystem='all';state.filters.chartVoice='all';state.filters.chartEndingVoice='all';render();}
});
app.addEventListener('change',e=>{
 const t=e.target;if(t.dataset.filter){state.filters[t.dataset.filter]=t.value;if(['paradigmKind','nounType'].includes(t.dataset.filter))state.filters.paradigmModel='all';if(['chartKind','chartNounType'].includes(t.dataset.filter))state.filters.chartModel='all';if(t.dataset.filter==='parseNounType')state.filters.parseNounStem='all';render();return;}
 if(t.dataset.extraParsings!==undefined){const s=currentSession();if(s?.q){toggleAdditionalParsings(attempt(s),t.checked);render();}return;}
 if(t.dataset.feature){const s=currentSession();if(!s?.q)return;const a=attempt(s),selected=parsingSelections(a)[Number(t.dataset.parsingIndex)];if(!selected)return;const k=t.dataset.feature,values=new Set(selected[k]||[]),id=t.id;t.checked?values.add(t.value):values.delete(t.value);selected[k]=[...values];invalidateParsing(a);render();document.getElementById(id)?.focus({preventScroll:true});return;}
 if(t.dataset.compoundType!==undefined){const s=currentSession();if(s?.q){const a=attempt(s);a.value=t.value;a.passed=false;a.checked=false;save();}}
 if(t.id==='nala-script'){state.nalaScript=t.value;render();}if(t.id==='nala-verse'){state.nalaVerse=t.value;render();}
});
app.addEventListener('focusin',e=>{if(e.target.matches('input[type=text]'))lastInput=e.target;});
app.addEventListener('input',e=>{
 const t=e.target;if(t.dataset.paradigmCell!==undefined){const s=currentSession();if(s?.q){const a=attempt(s);a.values[Number(t.dataset.paradigmCell)]=t.value;a.passed=false;save();}}
 if(t.dataset.singleAnswer!==undefined){const s=currentSession();if(s?.q){const a=attempt(s);a.value=t.value;a.passed=false;save();}}
 if(t.dataset.translation){state.nalaDrafts[t.dataset.translation]=t.value;save();}
 if(t.dataset.search==='compounds'){const v=t.value.toLocaleLowerCase();$('#compound-reference').innerHTML=compoundRows(COMPOUNDS.filter(q=>[q.form,q.meaning,...q.types.map(x=>TYPE[x].name),...q.expansions.map(x=>x.text)].join(' ').toLocaleLowerCase().includes(v)));}
 if(t.dataset.search==='vocabulary'){const v=t.value.toLocaleLowerCase();$('#vocabulary-list').innerHTML=glossaryRows(NALA_VOCAB.filter(q=>(q.term+' '+q.meaning).toLocaleLowerCase().includes(v)));}
});
$('#close-vocab').addEventListener('click',()=>$('#vocab-dialog').close());
$('.skip-link').addEventListener('click',e=>{e.preventDefault();$('#main-content').focus();});
document.addEventListener('keydown',e=>{
 if($('#vocab-dialog').open||e.isComposing)return;
 if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();if(currentSession())advance(false);return;}
 const editable=e.target.matches('input[type=text],input[type=search],textarea,select');
 if(isFlash()&&!editable){if([' ','Enter'].includes(e.key)&&e.target.tagName!=='BUTTON'){e.preventDefault();flip();}if(e.key==='1'){e.preventDefault();const s=currentSession();if(s?.q&&attempt(s).revealed)advance(false);}if(e.key==='2'){e.preventDefault();const s=currentSession();if(s?.q&&attempt(s).revealed)advance(true);}if(e.key==='ArrowRight'){e.preventDefault();advance(false);}}
 else if(e.key==='Enter'&&!e.shiftKey&&!e.target.matches('textarea,select,input[type=search],button')&&currentSession()){e.preventDefault();check();}
});
window.addEventListener('hashchange',()=>{render();window.scrollTo({top:0,behavior:'instant'});});
render();
