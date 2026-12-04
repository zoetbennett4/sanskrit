import {VERB_ENDINGS} from './content.mjs?v=20261204-endings-vigraha';
import {ATHEMATIC_ENDINGS} from './verb-endings.mjs?v=20261204-combined-practice';

// Practice uses the same stem/mood-vowel convention as the endings charts.
// For nouns, remove only the fixed lexical portion, retaining the inflectional
// stem vowel and its alternations (including the model's internal sandhi).
export function endingPracticeParadigm(p){
 let forms,endingHint;
 if(p.kind==='noun'){
  const base=p.stem.replace(/[aāiīuūṛṝ]$/u,'');
  forms=p.forms.map(row=>row.map(cell=>cell.map(form=>{
   if(!form.startsWith(base))throw new Error('Unrecognized noun base: '+p.id+' '+form);
   return form.slice(base.length);
  })));
  endingHint=`Omit ${base}-. Include the stem vowel.`;
 }else{
  const athematic=p.voice!=='passive'&&['VIII','IX'].includes(p.group);
  const source=athematic?ATHEMATIC_ENDINGS:VERB_ENDINGS;
  forms=source[p.system][p.voice==='passive'?'middle':p.voice].map(row=>row.map(cell=>Array.isArray(cell)?[...cell]:[cell]));
  if(athematic&&p.system==='imperative'&&p.voice==='active')forms[1][0]=p.group==='VIII'?['∅']:['āna','hi'];
  endingHint=athematic?'Omit the class sign and augment; include mood vowels.':'Include stem/mood vowels; omit the augment.';
 }
 return {...p,id:'endings-'+p.id,endingsOnly:true,endingHint,forms:forms.map(row=>row.map(cell=>cell.map(x=>!x||x==='∅'?'∅':'-'+x)))};
}

function normalizeEnding(value){
 const text=String(value??'').normalize('NFC').trim().toLocaleLowerCase().replace(/[‐‑–—−]/g,'-').replace(/^-\s*/u,'');
 return /^(?:0|ø)$/u.test(text)?'∅':text;
}
export function endingAnswersMatch(value,answers){
 const text=normalizeEnding(value);
 return !!text&&answers.some(answer=>normalizeEnding(answer)===text);
}
