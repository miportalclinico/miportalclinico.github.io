import type {SampleIssue} from './tipos';
import {clean} from './texto';

// Apartados de sangre a los que afecta cada incidencia cuando el laboratorio no concreta.
const SERUM=['bioquimica','cardiacos','pcr','pct','ferrico','lipidico'];
const BLOOD=['hemograma','coagulacion','gasometria',...SERUM];
const URINE=['orina','orina_sistema','orina_bioq'];
const SPECIMEN=/\b(?:muestra|suero|plasma|tubo|especimen)\b/;
// «Hemólisis: no», «Índice de hemólisis 5», «suero no hemolizado» no son incidencias.
const NEGATED=/\b(?:no|sin|ausencia|ausente|negativ[oa]|descart\w*)\b|\bindice\b(?!.*(?:\+|ligera|moderada|intensa|marcada|positiv))|\bhemolisis\s*[:=]?\s*\d/;

/** Incidencia avisada en una línea del informe. `section` es el apartado en el que aparece. */
export function sampleIssue(line: string,section: string): SampleIssue|null{
 const t=clean(line);
 let kind='',sections: string[]=[];
 if(/\bhemoliz|\bhemolisis\b|\bmuestra hemolitica\b/.test(t)&&(SPECIMEN.test(t)||/^(?:(?:presencia de|se observa|indice de|ligera|moderada|intensa|marcada)\s+)*hemolisis\b/.test(t))){kind='hemolizada';sections=SERUM;}
 else if(/\b(?:muestra|tubo|sangre)\b.*\b(?:coagulad[ao]|coagulo|microcoagulos)\b/.test(t)){kind='coagulada';sections=['hemograma','coagulacion'];}
 else if(/\b(?:muestra|suero|plasma)\b.*\blipemic[ao]\b/.test(t)){kind='lipémica';sections=SERUM;}
 else if(/\bmuestra\b.*\b(?:contaminada|diluida)\b/.test(t)){kind=/contaminada/.test(t)?'contaminada':'diluida';sections=BLOOD;}
 else if(/\b(?:error|fallo|defecto|problema)s?\s+(?:de|en)\s+(?:la\s+)?(?:extraccion|toma de (?:la )?muestra)\b|\bextraccion\s+(?:incorrecta|defectuosa|dificultosa)\b|\bmuestra\s+(?:mal extraida|incorrecta|inadecuada)\b/.test(t)){kind='con error de extracción';sections=BLOOD;}
 if(!kind||NEGATED.test(t))return null;
 // El apartado en el que aparece el aviso concreta a qué afecta.
 if(section==='orina')sections=URINE;
 else if(section==='cultivos'||section==='liquidos')return null;
 else if(section==='gasometria'||section==='coagulacion'||section==='hemograma')sections=[section];
 return {kind,sections};
}
