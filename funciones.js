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