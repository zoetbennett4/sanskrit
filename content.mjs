import {ATHEMATIC_PARADIGMS} from './athematic.mjs?v=20261204-all-course-voices';
import {PASSIVE_RULES,PASSIVE_FORMATIONS} from './passive.mjs?v=20261203-handout-only';
export {PASSIVE_NOTATION} from './passive.mjs?v=20261203-handout-only';
import { NOUN_BASE } from './reference-data.mjs';
import {COMPOUNDS as SOURCE_COMPOUNDS} from './handout-data.mjs?v=20261206-compound-review';
import {COMPOUND_EXPANSIONS} from './compound-expansions.mjs?v=20261206-compound-review';
export {PREVERBS,NALA_VOCAB} from './handout-data.mjs?v=20261206-compound-review';
export const COMPOUNDS=SOURCE_COMPOUNDS.map(q=>({...q,expansions:COMPOUND_EXPANSIONS[q.id]}));
export const CASES=['nominative','accusative','instrumental','dative','ablative','genitive','locative','vocative'];
export const CASE_LABELS=['Nominative','Accusative','Instrumental','Dative','Ablative','Genitive','Locative','Vocative'];
export const NUMBERS=['singular','dual','plural'];
export const SYSTEMS=['present','imperfect','imperative','optative'];
export const SYSTEM_LABELS={present:'Present indicative',imperfect:'Imperfect indicative',imperative:'Imperative',optative:'Optative'};
export const VOICE_LABELS={active:'Active',middle:'Middle',passive:'Passive'};
export const NOUNS=NOUN_BASE.map(n=>({...n,kind:'noun'}));
function nounFrom(id,base,oldPrefix,newPrefix,opts={}){
 const b=NOUNS.find(n=>n.id===base);
 const n={...b,...opts,id,stem:id,forms:b.forms.map(row=>row.map(answers=>answers.map(x=>x.replaceAll(oldPrefix,newPrefix))))};
 if(opts.gender==='feminine'&&b.gender!=='feminine')n.forms[1][2]=n.forms[1][2].map(x=>x.replace(/ṝn$/,'ṝs'));
 NOUNS.push(n);
}
nounFrom('bhartṛ','kartṛ','kar','bhar',{meaning:'husband; supporter'});
nounFrom('dātṛ','kartṛ','kar','dā',{meaning:'giver'});
nounFrom('netṛ','kartṛ','kar','ne',{meaning:'leader'});
nounFrom('rakṣitṛ','kartṛ','kart','rakṣit',{meaning:'protector'});
nounFrom('bhrātṛ','pitṛ','pit','bhrāt',{meaning:'brother'});
nounFrom('duhitṛ','pitṛ','pit','duhit',{meaning:'daughter',gender:'feminine'});
nounFrom('svasṛ','kartṛ','kart','svas',{meaning:'sister',gender:'feminine'});
// Perry permits -us and -ur here; keep -us as the displayed model answer.
for(const n of NOUNS.filter(x=>x.group.startsWith('ṛ')))for(const r of [4,5])for(const form of [...n.forms[r][0]])if(form.endsWith('us'))n.forms[r][0].push(form.slice(0,-1)+'r');
export const VERB_ENDINGS={
 present:{active:[['āmi','āvas','āmas'],['asi','athas','atha'],['ati','atas','anti']],middle:[['e','āvahe','āmahe'],['ase','ethe','adhve'],['ate','ete','ante']]},
 imperfect:{active:[['am','āva','āma'],['as','atam','ata'],['at','atām','an']],middle:[['e','āvahi','āmahi'],['athās','ethām','adhvam'],['ata','etām','anta']]},
 imperative:{active:[['āni','āva','āma'],['a','atam','ata'],['atu','atām','antu']],middle:[['ai','āvahai','āmahai'],['asva','ethām','adhvam'],['atām','etām','antām']]},
 optative:{active:[['eyam','eva','ema'],['es','etam','eta'],['et','etām','eyus']],middle:[['eya','evahi','emahi'],['ethās','eyāthām','edhvam'],['eta','eyātām','eran']]}
};
export const VERB_STEMS=[
 // Less common active/middle variants are included for complete paradigm practice.
 {id:'vad',root:'vad',stem:'vada',group:'a',voices:['active','middle'],meaning:'speak'},
 {id:'bhū',root:'bhū',stem:'bhava',group:'a',voices:['active','middle'],meaning:'be, become',usage:{middle:'uncommon'}},
 {id:'nī',root:'nī',stem:'naya',group:'a',voices:['active','middle'],meaning:'lead'},
 {id:'gam',root:'gam',stem:'gaccha',group:'a',voices:['active','middle'],meaning:'go'},
 {id:'kṣip',root:'kṣip',stem:'kṣipa',group:'a',voices:['active','middle'],meaning:'throw'},
 {id:'iṣ',root:'iṣ',stem:'iccha',group:'a',voices:['active','middle'],meaning:'wish',usage:{middle:'Vedic / Epic'}},
 {id:'labh',root:'labh',stem:'labha',group:'a',voices:['active','middle'],meaning:'obtain',usage:{active:'Epic'}},
 {id:'sev',root:'sev',stem:'seva',group:'a',voices:['active','middle'],meaning:'serve',usage:{active:'uncommon'}},
 {id:'ram',root:'ram',stem:'rama',group:'a',voices:['active','middle'],meaning:'enjoy oneself',usage:{active:'Vedic / poetic'}},
 {id:'tuṣ',root:'tuṣ',stem:'tuṣya',group:'ya',voices:['active','middle'],meaning:'be pleased',usage:{middle:'metrical'}},
 {id:'div',root:'div',stem:'dīvya',group:'ya',voices:['active','middle'],meaning:'play'},
 {id:'yudh',root:'yudh',stem:'yudhya',group:'ya',voices:['active','middle'],meaning:'fight',usage:{active:'uncommon'}},
 {id:'cur',root:'cur',stem:'coraya',group:'aya',voices:['active','middle'],meaning:'steal'},
 {id:'kṛ',root:'kṛ',stem:'kuru',stemLabel:'karo- / kuru-',group:'VIII',voices:['active','middle'],meaning:'make, do',paradigms:ATHEMATIC_PARADIGMS.kṛ},
 {id:'bandh',root:'bandh',stem:'badhnī',stemLabel:'badhnā- / badhnī-',group:'IX',voices:['active','middle'],meaning:'bind',paradigms:ATHEMATIC_PARADIGMS.bandh},
 // Passive stems are separate from the active/middle present stems.
 {id:'vad-passive',root:'vad',stem:'udya',group:'passive',voices:['passive'],meaning:'be said'},
 {id:'bhū-passive',root:'bhū',stem:'bhūya',group:'passive',voices:['passive'],meaning:'impersonal passive of be, become'},
 {id:'kṛ-passive',root:'kṛ',stem:'kriya',group:'passive',voices:['passive'],meaning:'be made'},
 {id:'gam-passive',root:'gam',stem:'gamya',group:'passive',voices:['passive'],meaning:'be gone to'},
 {id:'kṣip-passive',root:'kṣip',stem:'kṣipya',group:'passive',voices:['passive'],meaning:'be thrown'},
 {id:'iṣ-passive',root:'iṣ',stem:'iṣya',group:'passive',voices:['passive'],meaning:'be wished for'},
 {id:'nī-passive',root:'nī',stem:'nīya',group:'passive',voices:['passive'],meaning:'be led'},
 {id:'labh-passive',root:'labh',stem:'labhya',group:'passive',voices:['passive'],meaning:'be obtained'},
 {id:'sev-passive',root:'sev',stem:'sevya',group:'passive',voices:['passive'],meaning:'be served'},
 {id:'ram-passive',root:'ram',stem:'ramya',group:'passive',voices:['passive'],meaning:'impersonal passive of enjoy oneself'},
 {id:'tuṣ-passive',root:'tuṣ',stem:'tuṣya',group:'passive',voices:['passive'],meaning:'impersonal passive of be pleased'},
 {id:'div-passive',root:'div',stem:'dīvya',group:'passive',voices:['passive'],meaning:'be played'},
 {id:'yudh-passive',root:'yudh',stem:'yudhya',group:'passive',voices:['passive'],meaning:'be fought'},
 {id:'cur-passive',root:'cur',stem:'corya',group:'passive',voices:['passive'],meaning:'be stolen'},
 {id:'bandh-passive',root:'bandh',stem:'badhya',group:'passive',voices:['passive'],meaning:'be bound'}
];
export const STEM_RULES=PASSIVE_RULES;
export const FORMATIONS=PASSIVE_FORMATIONS;
export const COMPOUND_TYPES=[
 {id:'dvandva',name:'Dvandva',family:'Copulative',relation:'X and Y',formation:'Join coordinated noun stems. Inflect in the dual or plural, taking gender and declension from the last member; or use a neuter singular collective.',example:'nara + nārī → naranārī-',meaning:'men and women'},
 {id:'tatpurusa',name:'Tatpuruṣa',family:'Determinative · dependent',relation:'Y of / by / for / in X',formation:'The first member stands in a case relation to the last. With a passive participle, the first member often names the agent.',example:'vīrasena + suta → vīrasenasuta-',meaning:'son of Vīrasena'},
 {id:'karmadharaya',name:'Karmadhāraya',family:'Determinative · descriptive',relation:'X describes Y; also X like Y',formation:'The members describe or identify the same thing and share a case. Comparisons such as a man like a tiger also belong here. An adverb can instead modify an adjective.',example:'sarva + guṇa → sarvaguṇa-',meaning:'all qualities'},
 {id:'bahuvrihi',name:'Bahuvrīhi',family:'Possessive',relation:'someone / something having X-Y',formation:'The whole is an adjective describing an outside possessor. The final member may change its gender or stem form to allow agreement.',example:'saṃyata + indriya → saṃyatendriya-',meaning:'having controlled senses'}
];
