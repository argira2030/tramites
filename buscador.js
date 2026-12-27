/* Trámites · buscador.js · entiende frases. Sin internet, no envía ni guarda nada.
   Cada regla: expresión (sin tildes) → tarjetas, por orden, y aviso opcional. */
(function(g){
const R=[
['paro',/\b(en (el )?paro|cobrar el paro|el paro|desemple\w*|sin (trabajo|empleo|curro)|despid\w*|despedid\w*|me (han )?echa(do|ron)|le (han )?echa(do|ron)|perdi\w* (el|su|mi) (trabajo|empleo)|fin de contrato)\b/,['sepe-prestacion','lanbide-paro','sepe-cita','lanbide-rgi']],
['buscar trabajo',/\b(busc\w* (un )?(trabajo|empleo|curro)|quiero trabajar|ofertas? de (trabajo|empleo))\b/,['lanbide-empleo','lanbide-buscar-ofertas-de-empleo','bilbao-ekintza-buscar-trabajo']],
['cursos',/\b(cursos?|formacion)\b/,['lanbide-cursos']],
['dinero',/\b(ayudas? (economica|de dinero)|no (tengo|tiene) (dinero|ingresos)|sin (dinero|ingresos)|no llego a fin de mes|rgi|renta de garantia|emergencia social)\b/,['lanbide-rgi','aes-bilbao']],
['jubilacion',/\b(jubil\w*|pension\w*|retir(o|arme|arse))\b/,['segsocial-cita'],'No hay una ficha propia de jubilación. La cita en la Seguridad Social es el primer paso para preguntar.'],
['dependencia',/\b(dependen\w*|cuidador\w*|cuidar (de|a)|no (puede|puedo) valerse|no (puede|puedo) valerme)\b/,['dependencia']],
['discapacidad',/\b(discapaci\w*|minusval\w*)\b/,['discapacidad-bizkaia']],
['familia numerosa',/\b(familia numerosa|(tres|3) hijos)\b/,['familia-numerosa-bizkaia']],
['beca',/\b(becas?|ayuda (para|de) estudi\w*)\b/,['becas-no-universitarias-euskadi']],
['vivienda',/\b(vivienda|pisos?|alquil\w*|etxebide|desahuci\w*)\b/,['etxebide-apuntarme','etxebide-derecho','etxebide-solicitud']],
['dni',/\b(dni|pasaporte|carnet de identidad)\b/,['dni-cita','dni-electronico']],
['extranjeria',/\b(extranjer\w*|nie|tie|arraigo|nacionalidad|asilo|permiso de (residencia|trabajo)|sin papeles|regulariz\w*)\b/,['extranjeria-bizkaia','extranjeria-alava','extranjeria-gipuzkoa','extranjeria-estado']],
['padron',/\b(empadron\w*|padron)\b/,['volante-bilbao','volante-getxo']],
['aviso',/\b(farola|bache|averia|basura|queja|denunciar un problema|acera rota)\b/,['avisar-problema-bilbao','avisos-barakaldo','avisos-getxo','avisos-basauri','avisos-leioa','avisos-sestao']],
['seguridad social',/\b(seguridad social|vida laboral)\b/,['segsocial-cita']]
];
const V='desempleo despido despedido jubilacion jubilar pension dependencia discapacidad empadronamiento empadronar pasaporte vivienda alquiler extranjeria nacionalidad trabajo empleo economica numerosa'.split(' ');
const limpia=t=>String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
/* distancia 1, contando dos letras cambiadas de sitio */
function casi(a,b){if(a===b||Math.abs(a.length-b.length)>1)return false;let i=0;while(a[i]===b[i])i++;
 return a.slice(i+1)===b.slice(i+1)||a.slice(i)===b.slice(i+1)||a.slice(i+1)===b.slice(i)||(a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2))}
function frase(txt){const s=limpia(txt).split(' ').map(w=>w.length>5&&!V.includes(w)?V.find(v=>casi(w,v))||w:w).join(' ');
 const hit=R.filter(r=>r[1].test(s));if(!hit.length)return null;
 /* se alternan los temas para que ninguno quede tapado */
 const ids=[];for(let i=0;i<6;i++)hit.forEach(r=>{const id=r[2][i];if(id&&!ids.includes(id))ids.push(id)});
 return {ids,temas:hit.map(r=>r[0]),aviso:hit.map(r=>r[3]).filter(Boolean).join(' ')}}
g.fraseBusca=frase;
})(typeof window!=='undefined'?window:globalThis);
