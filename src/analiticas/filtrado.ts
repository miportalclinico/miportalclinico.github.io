/* Filtrado glomerular estimado con CKD-EPI 2021 (creatinina, edad y sexo; sin raza).
 * Lo usan el Analizador (editor_ui.js) y el Evolucionador mediante LabEditor.egfr().
 * Inker LA et al. N Engl J Med 2021;385:1737-1749. Misma fórmula que funcion_renal.html. */
import {enrichItem, inUnit, isPending} from './informe';
import type {Item} from './tipos';

export type Sex = 'male' | 'female' | '';
export interface Egfr {
  /** mL/min/1,73 m², sin redondear; null si no se puede calcular. */
  value: number | null;
  /** Creatinina usada, en mg/dL. */
  creatinine: number | null;
  /** Datos del paciente que faltan. */
  missing: ('edad' | 'sexo')[];
  /** Menor de 18 años: la fórmula no sirve. */
  child: boolean;
  /** El laboratorio ya informa un filtrado. */
  fromLab: boolean;
}

export function ckdEpi2021(creatinine: number, age: number, sex: 'male' | 'female'): number{
 const male=sex==='male',ratio=creatinine/(male?0.9:0.7);
 return 142*Math.min(ratio,1)**(male?-0.302:-0.241)*Math.max(ratio,1)**-1.2*0.9938**age*(male?1:1.012);
}

/** null si la analítica no trae una creatinina en sangre utilizable. */
export function egfr(items: Item[], age: number | null | undefined, sex: Sex | undefined): Egfr | null{
 const blood=items.filter(e=>e.section==='bioquimica'&&!e.historical);
 const item=blood.find(e=>e.key==='creatinina'&&Number.isFinite(e.num)&&!/[<>≤≥]/.test(e.raw));
 const creatinine=item?inUnit(enrichItem(item,{inferUnits:true}),'creat'):null;
 if(creatinine===null||!(creatinine>0))return null;
 const known=typeof age==='number'&&Number.isFinite(age)&&age>=1&&age<=120,child=known&&age<18;
 const missing: Egfr['missing']=[];if(!known)missing.push('edad');if(sex!=='male'&&sex!=='female')missing.push('sexo');
 const value=!child&&!missing.length?ckdEpi2021(creatinine,age as number,sex as 'male'|'female'):null;
 return {value,creatinine,missing:child?[]:missing,child,fromLab:blood.some(e=>e.key==='fg'&&!isPending(e))};
}
