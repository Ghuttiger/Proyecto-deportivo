async function obtenerClase(claseId){
    const resClase = await fetch(`${API_URL}/clases/${claseId}`);

    if (!resClase.ok) {
        console.error("No se encontró la clase");
        return null;
    }
    return await resClase.json();
}

async function reducirCupo(claseId){
    const clase = await obtenerClase(claseId);

    if(!clase){
        return false;
    }
    const cupoNuevo = clase.cupos - 1;

    const resReducirCupo = await fetch(`${API_URL}/clases/${claseId}`, {
        method: "PATCH",
        headers: {
            "Content-Type":"application/json"
        },
        body: JSON.stringify({
            cupos: cupoNuevo
        })
    });

    if (!resReducirCupo.ok) {
        console.error('Error al reducir cupos');
        return false;
    }

    return true;
}

async function eliminarListaEspera(listaEsperaId){
    const res = await fetch(
        `${API_URL}/lista-espera/${listaEsperaId}`,
        {
            method: "DELETE"
        }
    );

    if (!res.ok) {
        console.error("No se pudo eliminar el registro de lista-espera");
        return false;
    }

    return true;
}

async function crearReserva(datos,paymentId){ 
    let estadoPago = 'Pendiente';

    if (datos.tipoReserva === 'eventual') {
        estadoPago = 'Señado';
    } else if (datos.tipoReserva === 'abono' || datos.tipoReserva === 'espera') {
        estadoPago = 'Pagado';
        if (datos.tipoReserva === 'espera') {
            datos.tipoReserva = 'Señado';
        }
    }

    //const ahora = new Date();

    //const año = ahora.getFullYear();
    //const mes = String(ahora.getMonth() + 1).padStart(2, '0');
    //const dia = String(ahora.getDate()).padStart(2, '0');
    //const hora = ahora.getHours();
    //const minutos = String(ahora.getMinutes()).padStart(2, '0');

    //const fechaHora = `${año}-${mes}-${dia}-${hora}:${minutos}`;

    const idReserva =
        //`${datos.claseId}-${datos.email}-${fechaHora}`;
        `${datos.claseId}-${datos.email}`;

    const resCrearReserva = await fetch(`${API_URL}/reservas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            id: idReserva,
            claseId: datos.claseId,
            deporte: datos.deporte,
            cancha: datos.cancha,
            fecha: datos.fecha,
            hora: datos.hora,
            tipo: datos.tipoReserva,
            email: datos.email,
            nombre: datos.nombre,
            precioClase: datos.precioClase,
            totalPagado: datos.totalPagado,
            idPago1: paymentId,
            idPago2: null,
            estadoPago: estadoPago
        })
    });

    if (!resCrearReserva.ok) {
        console.error('Error al crear la reserva');
        return null;
    }
    return idReserva;
}

async function registrarPago(datos, paymentId, idsReservas) {
    await fetch(
        `${API_URL}/pagos`,
        {
            method: "POST",
            headers: {
                "Content-Type":"application/json"
            },
            body: JSON.stringify({
                idPago: paymentId,
                dni: datos.dni ?? datos.email ?? "",
                totalPagado: datos.totalPagado,
                reservas: idsReservas,
                cantidadReservas: idsReservas.length,
                tipoPago: datos.operacion
            })

        }
    );
}

async function procesarReserva(datos, paymentId) {

    const idsReservas = [];

    const resClases = await fetch(`${API_URL}/clases`);
    const clases = await resClases.json();

    const montoPorClase = Number((datos.totalPagado / datos.clases.length).toFixed(2)); //Se calcula realmente cuanto pagó por cada clase.

    console.log("datos.clases:", datos.clases);
    console.log("Longitud:", datos.clases.length);
    for (const claseId of datos.clases) {

        const clase = clases.find(c => c.id === claseId);

        if (!clase) {
            console.error("Clase no encontrada:", claseId);
            continue;
        }

        console.log("Clase obtenida:", claseId);

        const datosReserva = {
            claseId: clase.id,
            deporte: clase.deporte,
            cancha: clase.cancha,
            fecha: clase.fecha,
            hora: clase.hora,
            tipoReserva: datos.tipoReserva,
            email: datos.email,
            nombre: datos.nombre,
            precioClase: clase.precio,
            totalPagado: montoPorClase
        };

        console.log("Datos necesarios: ", datosReserva);

        const idReserva =
            await crearReserva(
                datosReserva,
                paymentId
            );
        console.log("ID de reserva:", idReserva);

        if (!idReserva) {
            console.error("No se pudo crear la reserva para la clase:", claseId);
            continue;
        }

        console.log(await reducirCupo(
            clase.id
        ));

        console.log("1-IDs de reservas (dentro):", idsReservas);
        idsReservas.push(
            idReserva
        );
        console.log("2-IDs de reservas (dentro):", idsReservas);

    }
    console.log("IDs de reservas (fuera):", idsReservas);

    await registrarPago(
        datos,
        paymentId,
        idsReservas
    );

}


async function procesarConfirmacion(datos, paymentId) {

    // Buscar el registro de lista de espera

    const resLista = await fetch(
        `${API_URL}/lista-espera/${datos.idListaEspera}`
    );

    if (!resLista.ok) {
        console.error(
            "No se encontró el registro de lista-espera."
        );
        return;
    }

    const registroLista = await resLista.json();

    // Obtener la clase

    const clase =
        await obtenerClase(
            registroLista.claseId
        );

    if (!clase) {
        return;
    }

    const datosReserva = {
        claseId: registroLista.claseId,
        deporte: registroLista.deporte,
        cancha: registroLista.cancha,
        fecha: registroLista.fecha,
        hora: registroLista.hora,
        tipoReserva: "espera",
        email: registroLista.email,
        nombre: registroLista.nombre,
        precioClase: clase.precio,
        totalPagado: clase.precio
    };

    const idReserva =
        await crearReserva(
            datosReserva,
            paymentId
        );

    if (!idReserva) {
        return;
    }

    await eliminarListaEspera(
        registroLista.id
    );

    await registrarPago(
        datosReserva,
        paymentId,
        [idReserva]
    );
}

async function procesarPagoTotal(datos, paymentId) {

    console.log("Datos de la reserva a actualizar:", datos);
    const resReserva = await fetch(
        `${API_URL}/reservas/${datos.idReserva}`
    );

    if (!resReserva.ok) {
        console.error(
            "No se encontró la reserva."
        );
        return;
    }

    const reservaActual =
        await resReserva.json();

    const totalPagado =
        (reservaActual.totalPagado || 0)
        +
        (datos.totalPagado || 0);

    console.log("Total pagado actualizado:", totalPagado);

    const resModificar =
        await fetch(
            `${API_URL}/reservas/${datos.idReserva}`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type":"application/json"
                },
                body: JSON.stringify({
                    estadoPago: "Pagado",
                    idPago2: paymentId,
                    totalPagado: totalPagado
                })
            }
        );

    if (!resModificar.ok) {
        console.error(
            "No se pudo actualizar la reserva."
        );
        return;
    }

    await registrarPago(
        datos,
        paymentId,
        [datos.idReserva]
    );
}

async function verificarPago() {

    try {
        const params = new URLSearchParams(window.location.search);

        const paymentId = params.get('payment_id');
        const status = params.get('status');
        const externalReference =
            params.get('external_reference');

        if (!paymentId || status !== 'approved') {
            return;
        }

        const procesado =
            localStorage.getItem('pago_procesado');

        if (procesado === paymentId) {
            console.log('Pago ya procesado');
            return;
        }

        localStorage.setItem(
            'pago_procesado',
            paymentId
        );

        const datos =
            externalReference
                ? JSON.parse(externalReference)
                : null;

        if (!datos) {
            return;
        }

        switch (datos.operacion) {
            case 'reserva': //reservas desde clases.html. Lo mismo que prereservas.
            case 'prereserva': //prereservas desde reservas.html.
                await procesarReserva(
                    datos,
                    paymentId
                );
                break;
            case 'confirmacion': //confirmación de usuarios en lista de espera desde reservas.html.
                await procesarConfirmacion(
                    datos,
                    paymentId
                );
                break;
            case 'pagoTotal':   //pago de lo restante de los usuarios de reservas eventuales desde reservas.html.
                await procesarPagoTotal(
                    datos,
                    paymentId
                );
                break;
            default:
                console.error(
                    'Operación desconocida:',
                    datos.operacion
                );
                break;
        }
    } catch (error) {
        console.error(
            'Error al verificar pago:',
            error
        );
    }
}

verificarPago();