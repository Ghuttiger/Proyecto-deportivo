     function cerrarSesion() {
      localStorage.removeItem('sesion');
      alert('Cierre de sesión exitoso.');
      window.location.href = 'auth.html';
    }
    function activarFuncionesPorRol() {
        const sesion = JSON.parse(localStorage.getItem('sesion'));
        if (sesion.rol === 'admin') {   
            document.getElementById('navAdmin').style.display   = 'list-item';
            document.getElementById('mobileAdmin').style.display = 'block';
        }
        if (sesion.rol === 'canchero' || sesion.rol === 'admin' ) {
            document.getElementById('navCrearClase').style.display   = 'list-item';
            document.getElementById('mobileCrearClase').style.display = 'block';
        }
    }
    function limitarAccesoPorRol(rolNecesario) {
        const sesion = JSON.parse(localStorage.getItem('sesion'));
        if (sesion.rol !== rolNecesario) {
        alert('No tenés permiso para acceder a esta página.');
        window.location.href = 'index.html';
    }
    }