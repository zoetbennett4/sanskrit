// Scope: professor's "Fall Q final 2026 -- what you're responsible for", p. 1.
// Models follow the course reference and Perry through XVII, including
// nadī (§183), the sister exception (§203), and ordinary kinship (§208).
export const NOUN_EXAM_TYPES=[
 {id:'a',label:'a-stems · masculine / neuter',genders:['masculine','neuter'],models:['deva','phala']},
 {id:'i',label:'i-stems · masculine / neuter / feminine',genders:['masculine','neuter','feminine'],models:['agni','vāri','mati']},
 {id:'u',label:'u-stems · masculine / neuter / feminine',genders:['masculine','neuter','feminine'],models:['bhānu','madhu','dhenu']},
 {id:'ā',label:'ā-stems · feminine',genders:['feminine'],models:['senā']},
 {id:'ī',label:'ī-stems · feminine',genders:['feminine'],models:['nadī']},
 {id:'ṛ-agent',label:'ṛ-stems · agent nouns',genders:['masculine'],models:['kartṛ']},
 {id:'ṛ-kinship',label:'ṛ-stems · kinship terms',genders:['masculine','feminine'],models:['pitṛ','mātṛ','svasṛ']}
];
export const NOUN_CHART_ORDER=['deva','phala','agni','vāri','mati','bhānu','madhu','dhenu','senā','nadī','pitṛ','mātṛ','kartṛ','svasṛ'];
const labels={a:'a-stem',i:'i-stem',u:'u-stem',ā:'ā-stem',ī:'ī-stem','ṛ-agent':'ṛ-stem · agent','ṛ-kinship':'ṛ-stem · kinship'};
export function nounType(n){return n.stem==='svasṛ'?'ṛ-kinship':n.group;}
export function nounTypeLabel(n){return n.stem==='svasṛ'?'ṛ-stem · sister type':labels[nounType(n)]||n.group;}
export function nounOptionLabel(n){return `${nounTypeLabel(n)} · ${n.gender} · ${n.stem}-`;}
export function nounMatchesType(n,type='all'){return type==='all'||nounType(n)===type;}
export function orderedNouns(nouns){
 const rank=new Map(NOUN_CHART_ORDER.map((stem,i)=>[stem,i]));
 return [...nouns].sort((a,b)=>(rank.get(a.stem)??100)-(rank.get(b.stem)??100));
}
export function isNounChartModel(n){return NOUN_CHART_ORDER.includes(n.stem);}
