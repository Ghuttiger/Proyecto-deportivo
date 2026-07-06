const zrok_3000 = "eb7h9dv686qa.shares.zrok.io";
const zrok_8080 = "v2k8lplfksiq.shares.zrok.io";
const zrok_5500 = "74rx97pybjls.shares.zrok.io";

const API_URL    = `https://${zrok_3000}`; //puerto 3000 
const PUERTO_8080 = `https://${zrok_8080}`; //puerto 8080
const PUERTO_5500 = `https://${zrok_5500}`; //puerto 5500

//variables a modificar según como se quiera trabajar con el ambiente.
const tiempo_necesario_para_abono = 0; //ABONO - Horas anteriores a una clase para que sea reservable en modalidad de abono.
const tiempo_necesario_para_eventual = 24; //EVENTUAL - Horas anteriores a una clase para que sea reservable en modalidad eventual.
const tiempo_necesario_para_espera = 30; //LISTA DE ESPERA - Minutos precisados antes de una clase para poder inscribirse en la lista de espera.
const duracion_clase = 60; //Duración de la clase en minutos para calcular el horario de finalización.
const abono_cancelacion_horas_antes = 48; //Horas anteriores a una clase para cancelar un abono y recibir la clase descontada en el siguiente abono.
const eventual_cancelacion_horas_antes = 24; //Horas anteriores a una clase para cancelar un eventual y recibir un reembolso.
const prereserva_inicio = 168; //Horas anteriores a la primera clase del mes para poder hacer una prereserva.
const prereserva_fin = 0; //Horas anteriores a la primera clase del mes en las que ya no se permite prereservar.
const minutos_revision = 5; //Cantidad de minutos entre cada revisión de asistencias pendientes para enviar notificaciones.
const asistencia_inicio = 0; //Minutos anteriores a la clase para poder registrar asistencia.
const actualizar_tiempo_restante = 1; //Segundos que tarda en actualizar el tiempo restante para reservar una clase, para inscribirse a la lista de espera.

//Para respetar las reglas de negocio mantener las siguientes variables en False.
const estado_prueba = false; //Variable que hice para modificar ciertas cosas para enseñar varias cosas sin tener en cuenta las restricciones del sistema.
const espera_directa = false; //Variable que permite anotarse a lista de espera sin necesidad de cupos vacios.
const presentismo_abierto = false; //Variable que permite registrar presentismo a cualquier hora.
const fingir_pago = false; //Variable que permite fingir un pago sin necesidad de usar Mercado Pago. Esto es útil para probar el sistema sin necesidad de pagar.

//estado_prueba = true. Consecuencias:

//La visualización de clases para reservar no se limita a las futuras.

//Reservar con abono permite registrarse a las clases independiente del día del mes actual y si ya ha pasado la primer clase.

//Reservar de forma eventual permite registrarse a las clases independiente de cuanto falte para la clase.

//Anotarse en la lista de espera permite inscribirse sin importar cuanto falte para la clase.

//Se puede prereservar incluso cuando no es el periodo de prereservación (Tener en cuenta que esto usa la suposición que la primera clase del mes anterior fue hace más de 28 días y 
//la primera clase del siguiente mes es al menos en 1 hora, si no fuera así se rompería el sistema de prereserva, y si se desea modificarlo para casos especificos se debe modificar 
//"obtenerPeriodoPrereserva(...)" en reservas.html).

//Se pueden cancelar reservas independiente de si ya comenzó o finalizó la clase.

//Dar presente en cualquier momento.

//Se puede crear clases del mes anterior.