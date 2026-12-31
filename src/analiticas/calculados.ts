/* Osmolalidad, tonicidad, gap osmolar, GOT/GPT, MELD-Na, urea/creatinina y LDL calculado.
 * Los usan el Analizador (editor_ui.js) y el Evolucionador mediante LabEditor.calculated().
 * La urea es urea en mg/dL, no BUN (BUN = urea / 2,14). */
import {clean} from './texto';
import {enzymeUnits} from './hepatico';
import {enrichItem, inUnit} from './informe';
import type {Item} from './tipos';

export interface Calculated {
  /** 2 × Na + glucosa/18 + urea/6, en mOsm/kg. null si falta algo o si el laboratorio ya la da calculada. */
  osm: number | null;
  /** Osmolalidad efectiva: 2 × Na + glucosa/18. La urea no cuenta. */
  tonicity: number | null;
  /** Medida − calculada (con esta fórmula, aunque el laboratorio dé otra calculada). */
  osmGap: number | null;
  /** GOT/GPT, y las dos enzimas en U/L. */
  astAlt: number | null; ast: number | null; alt: number | null;
  /** MELD-Na clásico (UNOS 2016), igual que meld_na.html, sin diálisis. */
  meldNa: number | null; bilirubin: number | null; inr: number | null;
  /** Urea/creatinina en sangre, las dos en mg/dL. */
  ureaCreat: number | null;
  /** Friedewald: total − HDL − triglicéridos/5; null si triglicéridos ≥400 mg/dL o si el laboratorio ya da el LDL. */
  ldl: number | null;
}

export function meldNaValue(bilirubin: number,creatinine: number,inr: number,sodium: number): number{
 const meld=Math.max(6,Math.min(40,Math.round(3.78*Math.log(Math.max(1,bilirubin))+11.2*Math.log(Math.max(1,inr))+9.57*Math.log(Math.min(4,Math.max(1,creatinine)))+6.43)));
 const na=Math.min(137,Math.max(125,sodium));
 return meld>11?Math.max(6,Math.min(40,Math.round(meld+1.32*(137-na)-0.033*meld*(137-na)))):meld;
}

export function calculated(items: Item[]): Calculated{
 const item=(section: string,key: string)=>{const e=items.find(x=>x.section===section&&x.key===key&&!x.historical&&Number.isFinite(x.num)&&!/[<>≤≥]/.test(x.raw));return e?enrichItem(e,{inferUnits:true}) as Item:null;};
 const positive=(n: number | null)=>n!==null&&n>0?n:null;
 const by=(e: Item | null,units: Record<string,number>)=>{const f=e?units[clean(e.unit||'').replace(/\s/g,'').replace(/µ/g,'u')]:undefined;return e&&f?positive(e.num*f):null;};
 const blood=(key: string)=>item('bioquimica',key),lipid={'mg/dl':1,'mmol/l':38.67};
 const na=positive(inUnit(blood('sodio'),'sodio')),urea=positive(inUnit(blood('urea'),'urea')),creat=positive(inUnit(blood('creatinina'),'creat'));
 const glucose=by(blood('glucosa'),{'mg/dl':1,'mmol/l':18.018}),bilirubin=by(blood('bili_total'),{'mg/dl':1,'umol/l':1/17.1});
 const measured=by(blood('osmol'),{'mosm/kg':1,'mosm/l':1,'mosm/kg h2o':1,'mosm/kgh2o':1,'mosmol/kg':1,'mosmol/l':1});
 const inrItem=item('coagulacion','inr'),inr=inrItem&&inrItem.num>0&&inrItem.num<30?inrItem.num:null;
 const ast=positive(enzymeUnits(blood('ast'))),alt=positive(enzymeUnits(blood('alt')));
 const total=by(item('lipidico','col_total'),lipid),hdl=by(item('lipidico','col_hdl'),lipid),tg=by(item('lipidico','tg'),{'mg/dl':1,'mmol/l':88.57});
 const reported=(section: string,key: string)=>items.some(e=>e.section===section&&e.key===key&&!e.historical);
 const tonicity=na!==null&&glucose!==null?2*na+glucose/18:null,osm=tonicity!==null&&urea!==null?tonicity+urea/6:null;
 const ldl=total!==null&&hdl!==null&&tg!==null&&tg<400?total-hdl-tg/5:null;
 return {
  osm:reported('bioquimica','osmol_calc')?null:osm,tonicity,osmGap:osm!==null&&measured!==null?measured-osm:null,
  astAlt:ast!==null&&alt!==null?ast/alt:null,ast,alt,
  meldNa:bilirubin!==null&&creat!==null&&inr!==null&&na!==null?meldNaValue(bilirubin,creat,inr,na):null,bilirubin,inr,
  ureaCreat:urea!==null&&creat!==null?urea/creat:null,
  ldl:ldl!==null&&ldl>0&&!reported('lipidico','col_ldl')?ldl:null,
 };
}
