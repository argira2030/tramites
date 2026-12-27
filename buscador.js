/* Trámites · buscador.js · entiende frases. Sin internet, no envía ni guarda nada.
   Cada regla: expresión (sin tildes) → tarjetas, por orden, y aviso opcional. */
(function(g){
const R=[
['paro',/\b(en (el )?paro|cobrar el paro|el paro|desemple\w*|sin (trabajo|empleo|curro|chamba)|no (tengo|tiene) (trabajo|empleo)|erte|finiquito|despid\w*|despedid\w*|me (han )?echa(do|ron)|le (han )?echa(do|ron)|perdi\w* (el|su|mi) (trabajo|empleo)|fin de contrato)\b/,['sepe-prestacion','lanbide-paro','sepe-cita','lanbide-rgi']],
['buscar trabajo',/\b(busc\w* (un )?(trabajo|empleo|curro)|quiero trabajar|(necesito|encontrar) (un )?(trabajo|empleo|curro)|curriculum|ofertas? de (trabajo|empleo))\b/,['lanbide-empleo','lanbide-buscar-ofertas-de-empleo','bilbao-ekintza-buscar-trabajo']],
['cursos',/\b(cursos?|formacion|cursillos?|aprender un oficio)\b/,['lanbide-cursos']],
['dinero',/\b(ayudas? (economica|de dinero)|no (tengo|tiene) (dinero|ingresos)|sin (dinero|ingresos)|no llego a fin de mes|no (puedo|puede) pagar|para comer|rgi|renta de garantia|emergencia social)\b/,['lanbide-rgi','aes-bilbao']],
['jubilacion',/\b(jubil\w*|retir(o|arme|arse))\b/,['jubilacion','segsocial-cita']],
['pension',/\b(viudedad|pension\w*)\b/,['segsocial-cita']],
['salud',/\b(osakidetza|medic[oa]s?|centro de salud|ambulatorio|pediatra|enfermer[oa]s?)\b/,['osakidetza-cita']],
['hacienda',/\b(hacienda|ogasuna|irpf|impuestos?|declaracion de (la )?renta|(hacer|presentar) la renta)\b/,['hacienda-bizkaia','hacienda-gipuzkoa','hacienda-alava']],
['dependencia',/\b(dependen\w*|cuidador\w*|cuidar (de|a)|alzheimer|demencia|no (puede|puedo) valerse|no (puede|puedo) valerme)\b/,['dependencia-bizkaia','dependencia-gipuzkoa','dependencia-alava','dependencia']],
['discapacidad',/\b(discapaci\w*|minusval\w*|invalidez|silla de ruedas)\b/,['discapacidad-bizkaia','discapacidad-gipuzkoa','discapacidad-alava']],
['familia numerosa',/\b(familia numerosa|(tres|3) hijos)\b/,['familia-numerosa-bizkaia','familia-numerosa-gipuzkoa','familia-numerosa-alava']],
['beca',/\b(becas?|ayuda (para|de) estudi\w*)\b/,['becas-no-universitarias-euskadi']],
['vivienda',/\b(vivienda|pisos?|casa|donde vivir|hipoteca|alquil\w*|etxebide|desahuci\w*)\b/,['etxebide-apuntarme','etxebide-derecho','etxebide-solicitud']],
['dni',/\b(dni|pasaporte|carnet de identidad|carne de identidad|documento de identidad)\b/,['dni-cita','dni-electronico']],
['extranjeria',/\b(extranjer\w*|nie|tie|arraigo|nacionalidad|asilo|permiso de (residencia|trabajo)|sin papeles|regulariz\w*)\b/,['extranjeria-bizkaia','extranjeria-alava','extranjeria-gipuzkoa','extranjeria-estado']],
['padron',/\b(empadron\w*|padron|certificado de residencia|me (he )?mudado|cambio de domicilio)\b/,['volante-bilbao','volante-getxo','volante-vitoria','volante-donostia','volante-barakaldo']],
['aviso',/\b(farolas?|bach\w*|socavon\w*|alcantarill\w*|sumidero|arqueta|aceras?|baldosas?|bordillo|asfalto|calzada|semaforos?|senal de trafico|banco roto|papeleras?|contenedor\w*|columpios?|barandilla|fuga de agua|arbol caido|ramas? caidas?|grafitis?|pintadas|ratas|suciedad|sucio|sucia|ruidos?|alumbrado|averia|basura|queja\w*|quejar\w*|sugerencia\w*|denunciar un problema)\b/,['avisar-problema-bilbao','avisos-barakaldo','avisos-getxo','avisos-basauri','avisos-leioa','avisos-sestao']],
['seguridad social',/\b(seguridad social|vida laboral)\b/,['segsocial-cita']]
];
const V='alcantarilla semaforo contenedor desempleo despido despedido jubilacion jubilar pension dependencia discapacidad empadronamiento empadronar pasaporte vivienda alquiler extranjeria nacionalidad trabajo empleo economica numerosa'.split(' ');
const limpia=t=>String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
/* distancia 1, contando dos letras cambiadas de sitio */
function casi(a,b){if(a===b||Math.abs(a.length-b.length)>1)return false;let i=0;while(a[i]===b[i])i++;
 return a.slice(i+1)===b.slice(i+1)||a.slice(i)===b.slice(i+1)||a.slice(i+1)===b.slice(i)||(a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2))}
/* Urgencias: van antes que cualquier trámite. Teléfonos comprobados en fuentes oficiales el 27/12/2026. */
const T112=['112','112 · Emergencias'],ANAR=['900202010','900 20 20 10 · ANAR, para niñas, niños y adolescentes'];
const SOS=[
[/\b(suicid\w*|matarme|quitar(me|se) la vida|(quiero|quiere) morir(me|se)?(?! de )|no (quiero|quiere) (seguir )?vivir|hacerme dano|autolesi\w*|cortarme las venas)\b/,
 'No tienes que pasar por esto a solas. Llama ahora. Si hay peligro inmediato, el 112.',[['024','024 · Atención a la conducta suicida'],T112]],
[/\b((me|le|nos) (pega|pegan|pego|pegaron|maltrata\w*|amenaza\w*|agrede\w*|ha (pegado|agredido|amenazado)|han (pegado|agredido|amenazado)|violo|violaron)|maltrat\w*(?! animal)|violencia (de genero|domestica|machista|en casa)|agresion sexual|abusos? sexual\w*|violacion(?! de (derechos|la))|miedo (de|a) mi (pareja|marido|ex|padre|novio))\b/,
 'Si estás en peligro ahora, llama al 112. El 016 atiende la violencia contra las mujeres.',[T112,['016','016 · Violencia contra las mujeres'],ANAR]],
[/\b(acoso escolar|bull?ying|ciberacoso)\b/,'Puedes hablarlo ahora. Si hay peligro, llama al 112.',[ANAR,T112]],
[/\b(socorro|auxilio|emergencia(?! social)|urgencia vital|ambulancia|infarto|ictus|no respira|no puedo respirar|se (ahoga|atraganta)|inconsciente|sobredosis|sangra mucho|incendio|hay fuego|accidente grave|me quieren matar|ayuda urgente(?! (para comer|economica|de dinero)))\b/,
 'Llama al 112.',[T112]]
];
function urgencia(txt){const s=limpia(txt),r=SOS.find(x=>x[0].test(s));return r?{texto:r[1],tel:r[2]}:null}
function frase(txt){const s=limpia(txt).split(' ').map(w=>w.length>5&&!V.includes(w)?V.find(v=>casi(w,v))||w:w).join(' ');
 let hit=R.filter(r=>r[1].test(s));
 /* en una urgencia, «casa» no significa que se busque vivienda */
 if(urgencia(txt)&&!/\b(piso|vivienda|alquil\w*|etxebide)\b/.test(s))hit=hit.filter(r=>r[0]!=='vivienda');
 /* algo roto, sin otro tema ni parte del cuerpo: se ofrece avisar al ayuntamiento */
 if(!hit.length&&/\b(rot[oa]s?|estropead\w*|atascad\w*|hundid\w*|averiad\w*|fundid[oa]s?|caid[oa]s?)\b/.test(s)&&!/\b(pierna|brazo|cadera|hueso|mano|pie|movil|telefono)\b/.test(s)){const a=R.find(r=>r[0]==='aviso');hit.push([a[0],a[1],a[2],'Si el problema está en la calle, avisa a tu ayuntamiento.'])}
 if(!hit.length)return null;
 /* se alternan los temas para que ninguno quede tapado */
 const ids=[];for(let i=0;i<6;i++)hit.forEach(r=>{const id=r[2][i];if(id&&!ids.includes(id))ids.push(id)});
 return {ids,temas:hit.map(r=>r[0]),aviso:hit.map(r=>r[3]).filter(Boolean).join(' ')}}
g.fraseBusca=frase;g.fraseUrgencia=urgencia;
/* Aviso de urgencia bajo la caja de búsqueda. En IDEAKEY es #tj-q; en Trámites, #q. */
if(typeof document!=='undefined'){
 const pinta=()=>{const i=document.getElementById('tj-q')||document.getElementById('q');if(!i)return;
  const u=urgencia(i.value),clave=u?u.texto:'';let c=document.getElementById('sos');
  document.documentElement.classList.toggle('sos-solo',!!u&&!frase(i.value));
  if(c&&c.dataset.k===clave)return;if(c)c.remove();if(!u)return;
  if(!document.getElementById('sos-css')){const e=document.createElement('style');e.id='sos-css';
   e.textContent='#sos{box-sizing:border-box;width:100%;margin:.6em 0;padding:.8em;border:3px solid #c00;border-radius:12px;background:#fff;color:#111}#sos p{margin:0 0 .4em;font-weight:700}#sos a{display:block;margin-top:.4em;padding:.7em;border-radius:8px;background:#b00020;color:#fff;font-weight:700;text-decoration:none}.sos-solo :is(#nec-g,#nec-s,#orgs,#cnt,#tj-g,#tj-s){display:none!important}';document.head.append(e)}
  c=document.createElement('div');c.id='sos';c.dataset.k=clave;c.setAttribute('role','alert');
  const p=document.createElement('p');p.textContent=u.texto;c.append(p);
  u.tel.forEach(t=>{const a=document.createElement('a');a.href='tel:'+t[0];a.textContent='📞 '+t[1];c.append(a)});
  (i.closest('#tj-qw')||(i.parentElement.classList.contains('xtop')?i.parentElement:i)).after(c)};
 document.addEventListener('input',pinta);document.addEventListener('click',()=>setTimeout(pinta));
}
})(typeof window!=='undefined'?window:globalThis);
