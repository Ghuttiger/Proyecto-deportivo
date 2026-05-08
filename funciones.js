     function cerrarSesion() {
      localStorage.removeItem('sesion');
      alert('Cierre de sesión exitoso.');
      window.location.href = 'auth.html';
    }
