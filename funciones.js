     function cerrarSesion() {
      localStorage.removeItem('sesion');
      alert('Cierre de sesión exitoso.');
      window.location.href = 'auth.html';
    }
    function activarFuncionesPorRol() {
        const sesion = JSON.parse(localStorage.getItem('sesion') || 'null');
        if (!sesion) return;
        if (sesion.rol === 'admin') {
            document.getElementById('navAdmin').style.display   = 'list-item';
            document.getElementById('mobileAdmin').style.display = 'block';
        }
        if (sesion.rol === 'canchero' || sesion.rol === 'admin' ) {
            document.getElementById('navCrearClase').style.display   = 'list-item';
            document.getElementById('mobileCrearClase').style.display = 'block';
        }
        if (sesion.rol === 'cliente') {
            const el = document.getElementById('navReservas');
            const elm = document.getElementById('mobileReservas');
            if (el) el.style.display = 'list-item';
            if (elm) elm.style.display = 'block';
        }
    }
    function limitarAccesoPorRol(rolNecesario) {
        const sesion = JSON.parse(localStorage.getItem('sesion'));
        if (sesion.rol!=="admin" && sesion.rol !== rolNecesario) {
            alert('No tenés permiso para acceder a esta página.');
            window.location.href = 'index.html';
        }
    }
    function cargarMenuMobile() {

        const menu = `<div class="menu-mobile" id="menuMobile">
        <a href="#actividades" onclick="cerrarMenu()">Actividades</a>
        <a href="#horarios" onclick="cerrarMenu()">Horarios</a>
        <a href="#contacto" onclick="cerrarMenu()">Contacto</a>
        <a href="admin.html"
            id="mobileAdmin"
            style="display:none"
            onclick="cerrarMenu()">
            Panel de control
        </a>

        <a href="crear-clase.html"
            id="mobileCrearClase"
            style="display:none"
            onclick="cerrarMenu()">
            Crear clase
        </a>
        </div>`;
        document.body.insertAdjacentHTML('beforeend', menu);

    } //proyecto futuro: refactorizar para no tener que cargar el menú desde JS, sino solo mostrar/ocultar opciones según rol

    async function cargarClases() {
    try {
        const resClases = await fetch(`${API_URL}/clases`);
        CLASES = await resClases.json();

        // Calcular cupos reales contando reservas
        const resReservas = await fetch(`${API_URL}/reservas`);
        const todasReservas = await resReservas.json();

        CLASES = CLASES.map(clase => {
            const reservasDeClase = todasReservas.filter(r => 
                r.claseId === clase.id && r.tipo !== 'espera'
            );
            return {
                ...clase,
                cupos: clase.cuposMax - reservasDeClase.length
            };
        });

    } catch (e) {
        CLASES = [];
        console.error('Error al cargar clases:', e);
    }
}


async function activarTiempoDeConfirmacion() {

    const ahora = new Date();

    try {
        const [resReservas, resNotificaciones] = await Promise.all([
            fetch(`${API_URL}/reservas?email=${encodeURIComponent(sesion.email)}`),
            fetch(`${API_URL}/notificaciones`)
        ]);

        const reservas = await resReservas.json();
        const notificaciones = await resNotificaciones.json();

        const reservasPendientes = reservas.filter(reserva => {
            if (reserva.estadoPago !== "Pendiente") return false;

            const fechaClase = new Date(`${reserva.fecha}T${reserva.hora}`);
            const diferenciaDias = (fechaClase - ahora) / (1000 * 60 * 60 * 24);

            return diferenciaDias >= 0 && diferenciaDias <= 7;
        });

        for (const reserva of reservasPendientes) {

            const yaTieneAviso = notificaciones.some(notificacion =>
                notificacion.tipo === "aviso" &&
                notificacion.email === reserva.email &&
                notificacion.clase === reserva.claseId
            );

            if (yaTieneAviso) continue;

            const fechaClase = new Date(`${reserva.fecha}T${reserva.hora}`);

            const diferenciaMinutos =
                (fechaClase - ahora) / (1000 * 60);

            if (
                diferenciaMinutos <= 30 ||      // faltan 30 min o menos
                diferenciaMinutos > 24 * 60     // faltan más de 24 hs
            ) {
                continue;
            }

            const resClase = await fetch(
                `${API_URL}/clases/${encodeURIComponent(reserva.claseId)}`
            );

            const clase = await resClase.json();

            const cantidadAvisos = notificaciones.filter(notificacion =>
                notificacion.tipo === "aviso" &&
                notificacion.clase === reserva.claseId
            ).length;

            if (cantidadAvisos >= clase.cupo) continue;

            await fetch(`${API_URL}/notificaciones`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    tipo: "aviso",
                    clase: reserva.claseId,
                    email: reserva.email,
                    mensaje:
                        `La clase de ${reserva.deporte} del ${reserva.fecha} a las ${reserva.hora} se encuentra disponible para vos. Por favor, confirmar disponibilidad en los próximos 30 minutos.`,
                    leida: false,
                    fecha: new Date().toISOString(),
                    fechaLeida: null
                })
            });
        }

    } catch (error) {
        console.error("Error al activar tiempo de confirmación:", error);
    }
}

function generarCodigoAsistencia() {
    return Math.floor(10000 + Math.random() * 90000).toString();
}

let ASISTENCIAS = [];
let verificandoAsistencias = false;
async function updateAsistencias(){
    try {
        const resAsistencias = await fetch(`${API_URL}/asistencias`);
        ASISTENCIAS = await resAsistencias.json();
    } catch (e) { ASISTENCIAS = [] }
}

async function existeAsistencia(claseId){
    await updateAsistencias();
    return ASISTENCIAS.find(a => a.claseId === claseId);
}

async function guardarAsistencia(claseId, codigo, alumnos, asistencias){
    await fetch(`${API_URL}/asistencias`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            claseId: claseId,
            alumnos: alumnos,
            asistencias: asistencias,
            codigo: codigo
        })
    });
}

async function verificarAsistenciasPendientes() {
    console.log("Verificando inicio de clases...");
    if (verificandoAsistencias) return;
    verificandoAsistencias = true;

    try {
        const resClases = await fetch(`${API_URL}/clases`);
        const clases = await resClases.json();
        const ahora = new Date();

        for (const clase of clases) {
            const inicio = new Date(`${clase.fecha}T${clase.hora}`);
            //console.log("Verificando inicio de clase:", clase.id," - ", inicio);
            //console.log("Inicio clase: ",inicio);
            if (inicio > ahora) continue;
            // Buscar si ya existe una asistencia para esta clase
            if(await existeAsistencia(clase.id)) continue;
            console.log("No existe lista de asistencia. Creando una para: ",clase.id);

            const resReservas = await fetch(`${API_URL}/reservas?claseId=${encodeURIComponent(clase.id)}`);
            const reservas = await resReservas.json();

            // Obtener los emails de los alumnos
            const alumnos = reservas
                .filter(r => r.estadoPago === "Pagado")
                .map(r => r.email);

            // Inicialmente todos figuran como Ausentes
            const asistencias = alumnos.map(() => "A");
            const codigo = generarCodigoAsistencia();

            await guardarAsistencia(clase.id, codigo, alumnos, asistencias);
            console.log("Asistencia guardada para: ",clase.id);
        }
    } finally {
        verificandoAsistencias = false;
    }
}

async function verificarNotificaciones() {
    try {
        const res  = await fetch(`${API_URL}/notificaciones?email=${encodeURIComponent(sesion.email)}&leida=false`);
        const notis = await res.json();
        console.log('Notificaciones encontradas:', notis);

        if (notis.length === 0) return;

        // Mostrar cada notificación
        notis.forEach(async noti => {
        alert(`🔔 ${noti.mensaje}`);

        // Marcarla como leída
        await fetch(`${API_URL}/notificaciones/${noti.id}`, {
            method:  'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ leida: true })
            });
        });

    } catch (e) {
        console.error('Error al cargar notificaciones:', e);
    }
}