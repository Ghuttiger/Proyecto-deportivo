const API_URL = 'http://localhost:3000';

async function verificarPago() {
  try {
    // Leer retorno de MP
    const params =
      new URLSearchParams(window.location.search);

    const paymentId =
      params.get('payment_id');

    const status =
      params.get('status');

    // Validar
    if (!paymentId || status !== 'approved') {
      document.getElementById('mensaje').textContent =
        'No se pudo verificar el pago.';
      return;
    }

    const response = await fetch(
      `http://localhost:8080/verify-payment/${paymentId}`
    );
    if (!response.ok) {
      throw new Error(
        'No se pudo verificar el pago.'
      );
    }

    const data =
      await response.json();

    if (!data.approved) {
      document.getElementById('mensaje').textContent =
        'El pago no fue aprobado.';
      return;
    }

    const metadata =
      data.metadata;

    // Morstrar info

    document.getElementById('deporte').textContent =
      metadata.deporte;

    document.getElementById('fecha').textContent =
      metadata.fecha;

    document.getElementById('hora').textContent =
      metadata.hora + ' hs';

    document.getElementById('tipo').textContent =
      metadata.tipoReserva === 'eventual'
        ? 'Reserva eventual'
        : 'Reserva con abono';


    // Verificar duplicados
    const resDuplicado = await fetch(
      `${API_URL}/reservas?id=${paymentId}`
    );

    const reservasDuplicadas =
      await resDuplicado.json();

    if (reservasDuplicadas.length > 0) {
      document.getElementById('mensaje').textContent =
        'La reserva ya fue registrada anteriormente.';
      return;
    }


    // Guardar Reserva (Usé Id para guardar el pago)
    await fetch(`${API_URL}/reservas`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        id: paymentId,
        claseId: metadata.claseId,
        deporte: metadata.deporte,
        cancha: metadata.cancha,
        fecha: metadata.fecha,
        hora: metadata.hora,
        // eventual o abono
        tipo: metadata.tipoReserva,
        email: metadata.email,
        nombre: metadata.nombre
      })
    });

    // Reducir cupos
    const resClase = await fetch(
      `${API_URL}/clases/${metadata.claseId}`
    );

    const clase =
      await resClase.json();

    await fetch(`${API_URL}/clases/${metadata.claseId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        cupos: clase.cupos - 1
      })
    });

    // Informe al usuario
    document.getElementById('mensaje').textContent =
      'Tu reserva fue registrada correctamente.';
    }

    catch (error) {
        console.error(error);
        document.getElementById('mensaje').textContent =
            'Ocurrió un error al procesar la reserva.';
    }
}

verificarPago();