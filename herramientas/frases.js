// node herramientas/frases.js  (desde la carpeta de tramites)
require('../buscador.js');
const U={suicidio:'024',violencia:'112,016',menor:'900202010',urgencia:'112'};
const casos=[
['familia numerosa en alava',null,'familia-numerosa-alava'],['empadronarme',null,'volante-donostia'],
['dependencia en alava',null,'dependencia-alava'],['mi madre no puede valerse',null,'dependencia-gipuzkoa'],['certificado de discapacidad',null,'discapacidad-alava'],
['quiero suicidarme','024'],['no quiero vivir','024'],['quiero quitarme la vida','024'],
['me pegan en casa','112,016'],['mi pareja me maltrata','112,016'],['mi marido me amenaza','112,016'],['tengo miedo de mi ex','112,016'],
['sufro bullying','900202010'],['socorro','112'],['mi padre no respira','112'],['necesito una ambulancia','112'],['hay un incendio','112'],
['me he quedado en paro',null,'sepe-prestacion'],['me han despedido',null,'sepe-prestacion'],['busco trabajo',null,'lanbide-empleo'],
['quiero hacer un curso',null,'lanbide-cursos'],['no llego a fin de mes',null,'lanbide-rgi'],['emergencia social',null,'lanbide-rgi'],
['me quiero jubilar',null,'jubilacion'],['pension de viudedad',null,'segsocial-cita'],['cita con el medico',null,'osakidetza-cita'],
['declaracion de la renta',null,'hacienda-bizkaia'],['hacienda gipuzkoa',null,'hacienda-gipuzkoa'],['renta de garantia',null,'lanbide-rgi'],['cuidar de mi madre',null,'dependencia'],['silla de ruedas',null,'discapacidad-bizkaia'],
['tengo tres hijos',null,'familia-numerosa-bizkaia'],['beca para estudiar',null,'becas-no-universitarias-euskadi'],
['busco piso de alquiler',null,'etxebide-apuntarme'],['renovar el dni',null,'dni-cita'],['permiso de residencia',null,'extranjeria-bizkaia'],
['me he mudado',null,'volante-bilbao'],['farola fundida',null,'avisar-problema-bilbao'],['quiero cortarme el pelo',null],['me muero de ganas',null]];
let mal=0;
for(const [t,tel,id] of casos){const u=fraseUrgencia(t),r=fraseBusca(t);
 const a=u?u.tel[0][0]:null, ok=(tel?!!u&&u.tel[0][0]===tel.split(',')[0]:a===null)&&(!id||(r&&r.ids.includes(id)));
 if(!ok){mal++;console.log('MAL:',t,'→',a,r&&r.ids[0])}}
console.log(casos.length-mal+'/'+casos.length+' bien');process.exit(mal?1:0);
