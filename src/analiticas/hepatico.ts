/* Índices hepáticos: factor R y FIB-4. Los usan el Analizador (editor_ui.js) y el Evolucionador (LabEditor). */
import {asCells, clean} from './texto';
import type {Item} from './tipos';

const exact=(items: Item[],section: string,key: string)=>items.find(e=>e.section===section&&e.key===key&&!e.historical&&Number.isFinite(e.num));

/** (GPT/ALT ÷ su límite alto) ÷ (FA ÷ su límite alto), con los límites del laboratorio; solo si alguna está alta. */
export function rFactor(items: Item[]): number | null{
 const alt=exact(items,'bioquimica','alt'),alp=exact(items,'bioquimica','alp'),altHigh=alt?.range?.high,alpHigh=alp?.range?.high;
 if(!alt||!alp||!(altHigh>0)||!(alpHigh>0)||!(alp.num>0)||!(alt.num>altHigh||alp.num>alpHigh))return null;
 return (alt.num/altHigh)/(alp.num/alpHigh);
}
/** Enzima en U/L: se escribe de varias formas según el laboratorio (UI/L en los del SES); sin unidad, se da por U/L. */
export function enzymeUnits(e: Item | null | undefined): number | null{
 return e&&Number.isFinite(e.num)&&['u/l','ui/l','iu/l','mu/ml','mui/ml',''].includes(clean(e.unit||'').replace(/\s/g,''))?e.num:null;
}
/** Plaquetas en ×10⁹/L. */
export function fib4Value(age: number | null | undefined,ast: number | null,alt: number | null,platelets: number | null): number | null{
 const between=(n: unknown,max: number)=>typeof n==='number'&&n>0&&n<=max;
 if(!Number.isInteger(age)||age<18||age>120||!between(ast,10000)||!between(alt,10000)||!between(platelets,2000))return null;
 return age*ast/(platelets*Math.sqrt(alt));
}
/** Datos del FIB-4 que trae una analítica; null si falta alguno. */
export function fib4Data(items: Item[]): {ast: number; alt: number; platelets: number} | null{
 const ast=enzymeUnits(exact(items,'bioquimica','ast')),alt=enzymeUnits(exact(items,'bioquimica','alt'));
 const count=items.find(e=>e.section==='hemograma'&&e.key==='plaquetas'&&!e.historical&&asCells(e)!==null);
 return ast!==null&&alt!==null&&count?{ast,alt,platelets:asCells(count)/1000}:null;
}
