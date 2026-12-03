// Only the root-to-passive examples and rules in W6 C1 (11-4), pp. 3–4.
export const PASSIVE_NOTATION=[
 ['C','consonant'],['R','resonant'],['R̥','syllabic resonant'],['a','guṇa vowel'],
 ['īya-','may reflect a root ending in i, ī, or ā']
];
export const PASSIVE_RULES=[];
export const PASSIVE_FORMATIONS=[];
function pattern(id,label,rule,example,pairs){
 const ruleId='passive-'+id;
 PASSIVE_RULES.push({id:ruleId,group:'passive',label,rule,example,origin:'handout',source:'W6 C1 11-4, pp. 3–4'});
 for(const [root,...answers] of pairs){
  PASSIVE_FORMATIONS.push({
   // Preserve the IDs of the retained cards and their review progress.
   id:`passive-passive-${root}`,group:'passive',label,root,answers,rule,ruleId,origin:'handout',inputKind:'root'
  });
 }
}
pattern('cac','CaC','CaC + ya → CaCya','pac → pacya-',[
 ['pac','pacya'],['daś','daśya']
]);
pattern('vac','vaC','vaC → uC; + ya','vad → udya-',[
 ['vad','udya'],['vac','ucya'],['vap','upya']
]);
pattern('yaj','yaC · yaj','yaj → ij; + ya','yaj → ijya-',[
 ['yaj','ijya']
]);
pattern('crac','CRaC','CRaC → CR̥C; + ya','grah → gṛhya-',[
 ['grah','gṛhya'],['prach','pṛcchya'],['svap','supya']
]);
pattern('crc','CaRC / CR̥C · i, u, ṛ','CR̥C + ya → CR̥Cya','vid → vidya-',[
 ['vid','vidya'],['muc','mucya'],['sṛj','sṛjya']
]);
pattern('nasal','CaRC · internal nasal','Internal nasal → ∅; + ya','bandh → badhya-',[
 ['bandh','badhya'],['śaṃs','śasya']
]);
pattern('final-i','CaR / CR̥ · i, ī','{i, ī} → ī / __ ya','ji → jīya-',[
 ['ji','jīya'],['nī','nīya']
]);
pattern('final-u','CaR / CR̥ · u, ū','{u, ū} → ū / __ ya','śru → śrūya-',[
 ['śru','śrūya'],['pū','pūya']
]);
pattern('final-r','CaR / CR̥ · ṛ','ṛ → ri / __ ya','kṛ → kriya-',[
 ['kṛ','kriya']
]);
pattern('final-long-r-ir','CaR / CR̥ · ṝ → īr','ṝ → īr / __ ya','stṝ → stīrya-',[
 ['stṝ','stīrya']
]);
pattern('final-long-r-ur','CaR / CR̥ · ṝ → ūr','ṝ → ūr / __ ya','pṝ → pūrya-',[
 ['pṝ','pūrya']
]);
pattern('final-n','CaR · final n','Add ya to the cited root, or an → ā / __ ya','tan → tāya- / tanya-',[
 ['tan','tāya','tanya'],['khan','khāya','khanya']
]);
pattern('final-m','CaR · final m','Cited root + ya','yam → yamya-',[
 ['yam','yamya']
]);
pattern('final-a','Cā','ā → ī / __ ya','dā → dīya-',[
 ['dā','dīya']
]);
PASSIVE_FORMATIONS.find(x=>x.root==='prach').rule='prach → pṛcch; + ya';
