import {featureOptions} from './study.mjs?v=20261204-combined-practice';

export function parsingSelections(attempt){
 if(!Array.isArray(attempt.parsings)||!attempt.parsings.length){
  attempt.parsings=[structuredClone(attempt.selected||{})];
  attempt.checked=false;attempt.passed=false;
 }
 return attempt.parsings;
}
export function invalidateParsing(attempt){attempt.checked=false;attempt.passed=false;attempt.revealed=false;}
export function toggleAdditionalParsings(attempt,enabled){
 const rows=parsingSelections(attempt);
 if(enabled&&rows.length===1){
  rows.push(...(attempt.hiddenParsings?.length?attempt.hiddenParsings:[{}]));
  delete attempt.hiddenParsings;
 }else if(!enabled&&rows.length>1){
  attempt.hiddenParsings=rows.splice(1);
 }
 invalidateParsing(attempt);
}
export function addParsing(attempt){parsingSelections(attempt).push({});invalidateParsing(attempt);}
export function removeParsing(attempt,index){
 const rows=parsingSelections(attempt);
 if(Number.isInteger(index)&&index>0&&index<rows.length){rows.splice(index,1);delete attempt.hiddenParsings;invalidateParsing(attempt);}
}

// Check actual case/number/gender or person/number/system/voice combinations.
// Several checked choices within one block mean their Cartesian combinations;
// separate blocks represent readings that cannot be combined that way.
export function assessParsings(q,selections){
 const options=featureOptions(q),keys=Object.keys(options);
 const signature=a=>JSON.stringify(keys.map(k=>a[k]));
 const wanted=new Set(q.analyses.map(signature)),found=new Set();
 const rows=(Array.isArray(selections)&&selections.length?selections:[{}]).map(selected=>{
  const fields=keys.map(key=>{
   const values=[...new Set(Array.isArray(selected?.[key])?selected[key]:[])];
   return {key,values,allowed:values.every(v=>options[key].includes(v))};
  });
  const complete=fields.every(f=>f.values.length&&f.allowed);
  const compatible=q.analyses.some(a=>fields.every(f=>!f.values.length||f.values.includes(a[f.key])));
  let combinations=complete?[{}]:[];
  for(const f of fields)combinations=combinations.flatMap(a=>f.values.map(value=>({...a,[f.key]:value})));
  let invalid=0;
  for(const a of combinations){const key=signature(a);if(wanted.has(key))found.add(key);else invalid++;}
  const correct=complete&&invalid===0;
  return {correct,incomplete:!complete,invalid,fields:fields.map(f=>({...f,correct:!!f.values.length&&f.allowed&&(complete?correct:compatible)}))};
 });
 const missing=q.analyses.filter(a=>!found.has(signature(a)));
 return {correct:rows.every(r=>r.correct)&&!missing.length,rows,matched:found.size,total:wanted.size,missing};
}
