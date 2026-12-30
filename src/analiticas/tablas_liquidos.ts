/* Tablas de rangos de los líquidos biológicos, con los valores del paciente marcados.
 * Se abren en «Revisión» al pulsar el nombre del líquido. Mismos umbrales que orientacion.ts (adultos). */
import {displayNum} from './texto';

export type FluidValues=Record<string, number|null|undefined>;
export interface FluidTable {head: string[]; rows: {name: string; patient: string; cells: {text: string; hit: boolean}[]}[]; note: string}

type Test=(v: number,all: FluidValues)=>boolean;
type Cell=string|[string,Test];
interface Row {name: string; key?: string; dec?: number; cells: Cell[]}
interface Def {head: string[]; rows: Row[]; note: string}

const over=(x: number): Test=>v=>v>x, from=(x: number): Test=>v=>v>=x, under=(x: number): Test=>v=>v<x, upTo=(x: number): Test=>v=>v<=x;
const between=(a: number,b: number): Test=>v=>v>a&&v<=b;

const DEFS: Record<string,Def>={
 lcr:{head:['Normal','Bacteriana','Vírica','Tuberculosa','Fúngica','Carcinomatosa'],rows:[
  {name:'Presión de apertura cmH₂O',key:'pres',cells:[['6–25',v=>v>=6&&v<=25],['15–50, casi siempre >20',from(15)],['6–30, suele ser normal',v=>v>=6&&v<=30],'Variable',['15–50',from(15)],['15–50; normal en la mitad o más',from(15)]]},
  {name:'Leucocitos/µL',key:'leu',cells:[['≤5',upTo(5)],['>1.000 (menos al inicio)',over(1000)],['5–1.000',between(5,1000)],['5–500, a veces hasta 1.000',between(5,500)],['5–500',between(5,500)],['5–1.000; normales en la mitad',between(5,1000)]]},
  {name:'PMN %',key:'pmn',cells:['Sin predominio',['>50',(v,a)=>v>50&&a.leu!>5],['≤50 (más las primeras 24–48 h)',(v,a)=>v<=50&&a.leu!>5],['≤50 o mixto',(v,a)=>v<=50&&a.leu!>5],['≤50',(v,a)=>v<=50&&a.leu!>5],['≤50',(v,a)=>v<=50&&a.leu!>5]]},
  {name:'Proteínas mg/dL',key:'prot',cells:[['≤50',upTo(50)],['80–500, a menudo >220',from(80)],['30–150, a veces hasta 200',v=>v>=30&&v<=200],['100–200 o más',from(100)],['50–250, a veces hasta 500',between(50,500)],['80–500',v=>v>=80&&v<=500]]},
  {name:'Glucosa LCR/sangre',key:'ratio',dec:2,cells:[['≥0,4',from(0.4)],['<0,4',under(0.4)],['≥0,4',from(0.4)],['<0,4',under(0.4)],['<0,4',under(0.4)],['<0,4 en la mitad o menos',under(0.4)]]},
  {name:'Glucosa mg/dL',key:'glu',cells:[['≥40',from(40)],['<40',under(40)],['≥40',from(40)],['<40',under(40)],['<40',under(40)],['<40 en la mitad o menos',under(40)]]},
  {name:'Lactato mmol/L',key:'lac',dec:1,cells:[['1,3–2,4',upTo(2.4)],['>3,9',over(3.9)],['Normal',upTo(2.4)],'Alto','—','—']},
 ],note:'Si la glucemia está alta, vale más el cociente que la glucosa en mg/dL. Los rangos se solapan.'},
 sinovial:{head:['Normal','No inflamatorio','Inflamatorio','Séptico'],rows:[
  {name:'Leucocitos/µL',key:'leu',cells:[['≤200',upTo(200)],['200–2.000',between(200,2000)],['2.000–50.000',between(2000,50000)],['>50.000 (o ≥25.000 con ≥90 % de PMN)',(v,a)=>v>50000||v>=25000&&a.pmn!=null&&a.pmn>=90]]},
  {name:'PMN %',key:'pmn',cells:[['<25',under(25)],['<25',under(25)],['>50',over(50)],['>75, a menudo ≥90',over(75)]]},
  {name:'Cristales',key:'crystals',cells:[['No',v=>v===0],['No',v=>v===0],['Sí en gota y pirofosfato',v=>v===1],'Suele no haber; si los hay, no la descartan']},
  {name:'Aspecto',cells:['Transparente','Transparente, amarillo claro','Amarillo turbio','Turbio o purulento']},
  {name:'Ejemplos',cells:['—','Artrosis, traumatismo, osteonecrosis','Artritis reumatoide, espondiloartritis, gota, pirofosfato, gonococo, tuberculosis','Artritis bacteriana']},
 ],note:'La gota y el pirofosfato pueden superar los 50.000 leucocitos/µL. No vale para prótesis articulares.'},
 pleural:{head:['Rango','Orienta a'],rows:[
  {name:'Proteínas líquido/suero',key:'protRatio',dec:2,cells:[['>0,5',over(0.5)],'Exudado']},
  {name:'LDH líquido/suero',key:'ldhRatio',dec:2,cells:[['>0,6',over(0.6)],'Exudado']},
  {name:'Albúmina suero − líquido g/dL',key:'grad',dec:1,cells:[['>1,2',over(1.2)],'Trasudado, aunque los otros criterios den exudado (diuréticos)']},
  {name:'pH',key:'ph',dec:2,cells:[['<7,20',under(7.2)],'Paraneumónico complicado o empiema; también neoplasia, tuberculosis, rotura esofágica']},
  {name:'Glucosa mg/dL',key:'glu',cells:[['<60',under(60)],'Paraneumónico complicado o empiema, artritis reumatoide, tuberculosis, neoplasia']},
  {name:'PMN %',key:'pmn',cells:[['>50',over(50)],'Paraneumónico, embolia pulmonar, proceso abdominal']},
  {name:'Mononucleares %',key:'mn',cells:[['>50',over(50)],'Neoplasia, tuberculosis, embolia pulmonar; >90 % más propio de tuberculosis o linfoma']},
  {name:'Eosinófilos %',key:'eos',cells:[['>10',over(10)],'Aire o sangre en la pleura; muchas veces sin causa']},
  {name:'ADA U/L',key:'ada',cells:[['>40',over(40)],'Tuberculosis si predominan mononucleares; empiema si predominan PMN']},
  {name:'Triglicéridos mg/dL',key:'tg',cells:[['>110',over(110)],'Quilotórax']},
  {name:'Hematocrito líquido/sangre',key:'hct',dec:2,cells:[['≥0,5',from(0.5)],'Hemotórax']},
  {name:'NT-proBNP pg/mL',key:'bnp',cells:[['>1.500',over(1500)],'Insuficiencia cardiaca']},
 ],note:'También es exudado si la LDH del líquido supera 2/3 del límite alto de la sérica.'},
 ascitico:{head:['Rango','Orienta a'],rows:[
  {name:'PMN/µL',key:'abs',cells:[['<250',under(250)],'Sin datos de peritonitis bacteriana']},
  {name:'PMN/µL',key:'abs',cells:[['≥250',from(250)],'Peritonitis bacteriana. Secundaria si además hay 2 de 3: proteínas >1 g/dL, glucosa <50 mg/dL, LDH mayor que el límite sérico']},
  {name:'GASA g/dL',key:'grad',dec:1,cells:[['≥1,1 con proteínas <2,5 g/dL',(v,a)=>v>=1.1&&a.prot!=null&&a.prot<2.5],'Cirrosis']},
  {name:'GASA g/dL',key:'grad',dec:1,cells:[['≥1,1 con proteínas ≥2,5 g/dL',(v,a)=>v>=1.1&&a.prot!=null&&a.prot>=2.5],'Insuficiencia cardiaca, Budd-Chiari precoz']},
  {name:'GASA g/dL',key:'grad',dec:1,cells:[['<1,1 con proteínas ≥2,5 g/dL',(v,a)=>v<1.1&&a.prot!=null&&a.prot>=2.5],'Carcinomatosis peritoneal, tuberculosis, pancreatitis']},
  {name:'GASA g/dL',key:'grad',dec:1,cells:[['<1,1 con proteínas <2,5 g/dL',(v,a)=>v<1.1&&a.prot!=null&&a.prot<2.5],'Síndrome nefrótico']},
  {name:'ADA U/L',key:'ada',cells:[['≥40',from(40)],'Tuberculosis peritoneal']},
  {name:'Triglicéridos mg/dL',key:'tg',cells:[['>200',over(200)],'Ascitis quilosa']},
  {name:'Amilasa',cells:['Mayor que en sangre','Ascitis pancreática o perforación']},
  {name:'Bilirrubina',cells:['Mayor que en sangre','Fuga biliar o perforación']},
  {name:'Creatinina',cells:['Mayor que en sangre','Orina en el peritoneo']},
 ],note:'GASA = albúmina en sangre − albúmina en líquido ascítico.'},
};

/** Tabla del líquido con el valor del paciente y las casillas en las que cae. */
export function fluidTable(id: string,values: FluidValues): FluidTable|null{
 const d=DEFS[id];if(!d)return null;
 return {head:['Dato','Paciente',...d.head],note:d.note,rows:d.rows.map(r=>{
  const v=r.key?values[r.key]:null,has=v!==null&&v!==undefined;
  const patient=!has?'—':r.key==='crystals'?(v?'Sí':'No'):(r.dec===undefined?String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g,'.'):displayNum(v,r.dec));
  return {name:r.name,patient,cells:r.cells.map(c=>typeof c==='string'?{text:c,hit:false}:{text:c[0],hit:has&&c[1](v,values)})};
 })};
}
