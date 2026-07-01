async function registrarPago(reserva, paymentId, idReserva) {
    await fetch(`${API_URL}/pagos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            idPago: paymentId,
            dni: reserva.dni || reserva.email || '',
            totalPagado: reserva.totalPagado,
            idClase: reserva.claseId,
            idReserva: idReserva,
            tipoPago: reserva.operacion
        })
    });
}

async function procesarReserva(reserva, paymentId) {

    const resClase = await fetch(`${API_URL}/clases/${reserva.claseId}`);

    if (!resClase.ok) {
        console.error('La clase no existe');
        return;
    }

    const claseVigente = await resClase.json();

    let estadoPago = 'Pendiente';

    if (reserva.tipoReserva === 'eventual') {
        estadoPago = 'Señado';
    } else if (reserva.tipoReserva === 'abono') {
        estadoPago = 'Pagado';
    }

    const ahora = new Date();

    const año = ahora.getFullYear();
    const mes = String(ahora.getMonth() + 1).padStart(2, '0');
    const dia = String(ahora.getDate()).padStart(2, '0');
    const hora = ahora.getHours();
    const minutos = String(ahora.getMinutes()).padStart(2, '0');

    const fechaHora = `${año}-${mes}-${dia}-${hora}:${minutos}`;

    const idReserva =
        `${reserva.claseId}-${reserva.email}-${fechaHora}`;

    const resCrearReserva = await fetch(`${API_URL}/reservas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            id: idReserva,
            claseId: reserva.claseId,
            deporte: reserva.deporte,
            cancha: reserva.cancha,
            fecha: reserva.fecha,
            hora: reserva.hora,
            tipo: reserva.tipoReserva,
            email: reserva.email,
            nombre: reserva.nombre,
            precioClase: reserva.precioClase,
            cantidadClases: reserva.cantidadClases,
            totalPagado: reserva.totalPagado,
            idPago1: paymentId,
            idPago2: null,
            estadoPago: estadoPago
        })
    });

    if (!resCrearReserva.ok) {
        console.error('Error al crear la reserva');
        return;
    }

    const resReducirCupo = await fetch(
        `${API_URL}/clases/${reserva.claseId}`,
        {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                cupos: claseVigente.cupos - 1
            })
        }
    );

    if (!resReducirCupo.ok) {
        console.error('Error al actualizar los cupos');
        return;
    }

    console.log('Reserva creada exitosamente');

    await registrarPago(
        reserva,
        paymentId,
        idReserva
    );
}

async function procesarConfirmacion(reserva, paymentId) {

    const resReserva = await fetch(
        `${API_URL}/reservas/${reserva.idReserva}`
    );

    if (!resReserva.ok) {
        console.error('No se encontró la reserva');
        return;
    }

    const reservaActual = await resReserva.json();

    const resClase = await fetch(
        `${API_URL}/clases/${reservaActual.claseId}`
    );

    if (!resClase.ok) {
        console.error('No se encontró la clase');
        return;
    }

    const clase = await resClase.json();

    const resModificarReserva = await fetch(
        `${API_URL}/reservas/${reserva.idReserva}`,
        {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                estadoPago: 'Pagado',
                idPago1: paymentId
            })
        }
    );

    if (!resModificarReserva.ok) {
        console.error('Error al actualizar la reserva');
        return;
    }

    const resReducirCupo = await fetch(
        `${API_URL}/clases/${reservaActual.claseId}`,
        {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                cupos: clase.cupos - 1
            })
        }
    );

    if (!resReducirCupo.ok) {
        console.error('Error al reducir cupos');
        return;
    }

    console.log('Confirmación procesada');

    await registrarPago(
        reserva,
        paymentId,
        reserva.idReserva
    );
}

async function procesarPagoTotal(reserva, paymentId) {

    const resReserva = await fetch(
        `${API_URL}/reservas/${reserva.idReserva}`
    );

    if (!resReserva.ok) {
        console.error('No se encontró la reserva');
        return;
    }

    const resModificarReserva = await fetch(
        `${API_URL}/reservas/${reserva.idReserva}`,
        {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                estadoPago: 'Pagado',
                idPago2: paymentId
            })
        }
    );

    if (!resModificarReserva.ok) {
        console.error('Error al actualizar la reserva');
        return;
    }

    console.log('Pago total procesado');

    await registrarPago(
        reserva,
        paymentId,
        reserva.idReserva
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

        const reserva =
            externalReference
                ? JSON.parse(externalReference)
                : null;

        if (!reserva) {
            return;
        }

        switch (reserva.operacion) {

            case 'reserva':
            case 'prereserva':
                await procesarReserva(
                    reserva,
                    paymentId
                );
                break;

            case 'confirmacion':
                await procesarConfirmacion(
                    reserva,
                    paymentId
                );
                break;

            case 'pagoTotal':
                await procesarPagoTotal(
                    reserva,
                    paymentId
                );
                break;

            default:
                console.error(
                    'Operación desconocida:',
                    reserva.operacion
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