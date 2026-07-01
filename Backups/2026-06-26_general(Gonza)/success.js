async function verificarPago() {
    try {
        const params = new URLSearchParams(window.location.search);
        const paymentId = params.get('payment_id');
        const status = params.get('status');
        const externalReference = params.get('external_reference');

        if (!paymentId || status !== 'approved') return;

        // Freno instantáneo - si ya está procesando o procesado, salir
        const procesada = localStorage.getItem('reserva_procesada');
        if (procesada === paymentId) {
            console.log('Ya procesada, saliendo');
            return;
        }

        // Marcar INMEDIATAMENTE antes de cualquier fetch
        localStorage.setItem('reserva_procesada', paymentId);

        const reserva = externalReference ? JSON.parse(externalReference) : null;
        if (!reserva) return;

        // Obtener información de la clase para reducir cupos
        const resClase = await fetch(`${API_URL}/clases/${reserva.claseId}`);
        if (!resClase.ok) {
            console.error('La clase no existe');
            return;
        }

        const claseVigente = await resClase.json();

        // Definir estado de pago según tipo de reserva
        let estadoPago = 'Pendiente';
        if (reserva.tipoReserva === 'eventual') {
            estadoPago = 'Señado';
        } else if (reserva.tipoReserva === 'abono') {
            estadoPago = 'Pagado';
        }

        // ═══════════════════════════════════════════════════════════════
        // GENERAR ID DE RESERVA: claseId-email-fecha-hora
        // ═══════════════════════════════════════════════════════════════
        
        const ahora = new Date();

        const año = ahora.getFullYear();
        const mes = String(ahora.getMonth() + 1).padStart(2, '0');
        const dia = String(ahora.getDate()).padStart(2, '0');
        const hora = ahora.getHours();
        const minutos = String(ahora.getMinutes()).padStart(2, '0');

        const fechaHora = `${año}-${mes}-${dia}-${hora}:${minutos}`;

        const idReserva = `${reserva.claseId}-${reserva.email}-${fechaHora}`;

        // ═══════════════════════════════════════════════════════════════
        // CREAR LA RESERVA (después de confirmar el pago)
        // ═══════════════════════════════════════════════════════════════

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

        if (resCrearReserva.ok) {
            await fetch(`${API_URL}/pagos`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    idPago: paymentId,
                    dni: reserva.dni || reserva.email || '',
                    totalPagado: reserva.totalPagado,
                    idClase: reserva.claseId,
                    idReserva: idReserva,
                    tipoPago: reserva.estadoPago
                })
            });
        }

        if (!resCrearReserva.ok) {
            console.error('Error al crear la reserva');
            return;
        }

        console.log('Reserva creada exitosamente con ID:', idReserva);

        // ═══════════════════════════════════════════════════════════════
        // REDUCIR CUPO EN LA CLASE
        // ═══════════════════════════════════════════════════════════════

        const resReducirCupo = await fetch(`${API_URL}/clases/${reserva.claseId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ cupos: claseVigente.cupos - 1 })
        });

        if (!resReducirCupo.ok) {
            console.error('Error al actualizar los cupos de la clase');
            return;
        }

        console.log('Cupo reducido exitosamente');

    } catch (error) {
        console.error('Error:', error);
    }
}

verificarPago();