/**
 * Datos fijos: roles, textos e imágenes.
 */
'use strict';

/** Roles disponibles y su emoji de respaldo. */
const ROLES={Aldeano:'🧑‍🌾','Hombre lobo':'🐺',Vidente:'🔮',Bruja:'🧪',Cazador:'🏹',Cupido:'💘','Niña':'👧','Ladrón':'🗝️',Zorro:'🦊','Niño Salvaje':'🌿','Domador de Osos':'🐻'};
const STORAGE_KEY='castronegro1';

/** Nombre de la imagen de cada rol (assets/roles). */
const ROLE_FILES={Aldeano:'aldeano','Hombre lobo':'lobo_comun',Vidente:'vidente',Bruja:'bruja',Cazador:'cazador',Cupido:'cupido','Niña':'nina_pequena','Ladrón':'ladron',Zorro:'zorro','Niño Salvaje':'nino_salvaje','Domador de Osos':'domador_osos'};
const IMAGE_NAMES=[...Object.values(ROLE_FILES),'muerto','alguacil','pocion_vida','pocion_muerte'];
const IMAGES=Object.fromEntries(IMAGE_NAMES.map(f=>[f,'assets/roles/'+f+'.png']));
const image=(f,c='',alt='')=>IMAGES[f]?`<img src="${IMAGES[f]}" class="${c}" alt="${alt}">`:'';

/** Lobos según el número de jugadores. */
const wolves=n=>n<12?2:n<17?3:4;

/** Pasos de la noche: [título, guion del narrador, rol que despierta]. */
const NIGHT_STEPS={
alguacil:['Alguacil','«Despierten todos y elijan al alguacil». Toca el asiento del elegido.',null],
nino:['Niño Salvaje','«Niño Salvaje, despierta y señala a tu modelo». Toca su asiento. Si el modelo muere, el niño se vuelve lobo.','Niño Salvaje'],
zorro:['Zorro','«Zorro, despierta». Si quiere usar su poder, toca al jugador del centro de un grupo de 3 vecinos. No está obligado.','Zorro'],
ladron:['Ladrón','«Ladrón, despierta». Muéstrale las 2 cartas sobrantes. Si cambia, toca su asiento y elige su nueva carta. Si las dos son lobos, debe tomar una.','Ladrón'],
cupido:['Cupido','«Cupido, despierta y señala a dos enamorados». Toca dos asientos.','Cupido'],
love:['Enamorados','Toca el hombro de los enamorados. «Despierten, reconózcanse y vuelvan a dormir».',null],
vidente:['Vidente','«Vidente, despierta y señala a quién quieres conocer». Toca el asiento y muéstrale la carta.','Vidente'],
lobos:['Hombres lobo','«Lobos, despierten y elijan una víctima». Toca a la víctima. La niña puede espiar entreabriendo los ojos.','Hombre lobo'],
bruja:['Bruja','«Bruja, despierta». Señálale la víctima. Puede usar cada poción una sola vez. Para envenenar, toca un asiento.','Bruja']};

const V='Matar a todos los Hombres Lobo.';

/** Fichas de rol: [nombre, descripción, objetivo]. */
const ROLE_INFO={
'Hombre lobo':['Hombres Lobo',['Cada noche devoran a un aldeano.'],'Matar al resto de habitantes de la aldea.'],
Aldeano:['Aldeano',['No tiene ninguna habilidad especial.','Hay 9 Aldeanos Comunes en total.'],V],
Vidente:['Vidente',['Cada noche despierta y puede ver la carta de algún jugador.'],V],
Cupido:['Cupido',['Despierta la primera noche y designa a dos jugadores, que quedarán enamorados toda la partida.','Puede designarse a sí mismo como uno de los enamorados.','Si uno de los enamorados muere, el otro muere de pena inmediatamente después.','Un enamorado nunca puede votar en contra de su pareja (ni siquiera para despistar).','Si un enamorado es Aldeano y el otro Hombre Lobo o Flautista, el objetivo de ambos cambia: deberán eliminar a los demás jugadores para ganar.'],V],
Bruja:['Bruja',['Despierta todas las noches después de los Hombres Lobo.','Tiene una poción curativa para resucitar y una venenosa que mata.','Solo puede usar cada una una vez.','Se puede resucitar a sí misma.'],V],
Cazador:['Cazador',['Al morir dispara a otro jugador, que también muere.'],V],
'Niña':['Niña',['Mientras los Hombres Lobo están despiertos, puede entreabrir los ojos para espiarlos.','No debe dejarse descubrir.'],V],
'Ladrón':['Ladrón',['La primera noche mira las dos cartas sobrantes y puede cambiar la suya por una de ellas.','Si las dos son Hombres Lobo, está obligado a tomar una.'],'Cumplir el objetivo de su personaje.'],
Zorro:['Zorro',['Despierta durante la noche y puede elegir un grupo de 3 jugadores vecinos.','Si en ese grupo hay al menos 1 Hombre Lobo, el narrador le hará un gesto afirmativo.','Si no hay ninguno, el Zorro pierde su poder para el resto de la partida.','Despierta todas las noches, pero no está obligado a usar su poder.'],V],
'Domador de Osos':['Domador de Osos',['Cada mañana, tras descubrir las víctimas, si hay al menos un Hombre Lobo adyacente al Domador de Osos, el narrador emite un gruñido.','Solo se tienen en cuenta los vecinos que sigan en juego.'],V],
'Niño Salvaje':['Niño Salvaje',['Al principio es un Aldeano.','Durante la primera noche elige un jugador.','Si ese jugador muere, el Niño Salvaje se transforma en Hombre Lobo.','Mientras siga vivo, actúa como Aldeano.'],'Cumplir el objetivo de su personaje.'],
Alguacil:['Alguacil',['Es un cargo que se suma a la carta del jugador elegido.','Su voto vale por dos.','Al morir, nombra a su sucesor.'],'Cumplir el objetivo de su personaje.']
};
