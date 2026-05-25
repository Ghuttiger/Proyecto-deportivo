const API_URL = 'https://uw9yxtjdgld1.shares.zrok.io';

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

        // Verificar duplicado en servidor igual
        const resDuplicado = await fetch(`${API_URL}/reservas?id=${paymentId}`);
        const reservasDuplicadas = await resDuplicado.json();
        console.log('duplicados encontrados:', reservasDuplicadas.length);
        if (reservasDuplicadas.length > 0) {
            console.log('Ya existe en servidor');
            return;
        }

        const reserva = externalReference ? JSON.parse(externalReference) : null;
        if (!reserva) return;

        // Guardar reserva
        await fetch(`${API_URL}/reservas`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                id: paymentId,
                claseId: reserva.claseId,
                deporte: reserva.deporte,
                cancha: reserva.cancha,
                fecha: reserva.fecha,
                hora: reserva.hora,
                tipo: reserva.tipoReserva,
                email: reserva.email,
                nombre: reserva.nombre
            })
        });

        // Reducir cupo
const resClase = await fetch(`${API_URL}/clases/${reserva.claseId}`);
const clase = await resClase.json();
console.log('cupos antes del PATCH:', clase.cupos);
const resPatch = await fetch(`${API_URL}/clases/${reserva.claseId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ cupos: clase.cupos - 1 })
});
console.log('status PATCH:', resPatch.status);

console.log('Todo listo');

    } catch (error) {
        console.error('Error:', error);
    }
}

verificarPago();