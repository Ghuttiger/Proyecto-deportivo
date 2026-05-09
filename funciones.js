     function cerrarSesion() {
      localStorage.removeItem('sesion');
      alert('Cierre de sesión exitoso.');
      window.location.href = 'auth.html';
    }
    function activarFuncionesPorRol() {
        const sesion = JSON.parse(localStorage.getItem('sesion'));
        if (sesion.rol === 'cliente') {
        document.getElementById('btnCliente').style.display  = 'inline-block';
        }
    }
    function limitarAccesoPorRol(rolNecesario) {
        const sesion = JSON.parse(localStorage.getItem('sesion'));
        if (sesion.rol !== rolNecesario) {
        alert('No tenés permiso para acceder a esta página.');
        window.location.href = 'index.html';
    }
    }