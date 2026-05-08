// sesion.js — agregar al final del <body> en index.html
// <script src="sesion.js"></script>

(function () {
  const sesion = JSON.parse(localStorage.getItem('atletico_sesion') || 'null');

  // Si no hay sesión, redirigir al login
  if (!sesion) {
    window.location.href = 'auth.html';
    return;
  }

  // Mostrar nombre del usuario en la navbar
  const nav = document.querySelector('nav');
  if (nav) {
    const usuario = document.createElement('div');
    usuario.style.cssText = `
      display: flex; align-items: center; gap: 10px;
      font-size: 0.82rem; color: rgba(255,255,255,0.6);
    `;
    usuario.innerHTML = `
      <span>👋 ${sesion.nombre.split(' ')[0]}</span>
      <button onclick="cerrarSesion()" style="
        background: rgba(255,255,255,0.08);
        border: 1px solid rgba(255,255,255,0.12);
        color: rgba(255,255,255,0.6);
        font-size: 0.75rem;
        padding: 5px 10px;
        border-radius: 4px;
        cursor: pointer;
        font-family: inherit;
      ">Salir</button>
    `;
    // Insertar antes del botón hamburguesa o al final del nav
    const hamburger = nav.querySelector('.hamburger');
    if (hamburger) {
      nav.insertBefore(usuario, hamburger);
    } else {
      nav.appendChild(usuario);
    }
  }
})();
// Función para verificar rol en cada página
function requiereRol(rolNecesario) {
  if (!sesion || sesion.rol !== rolNecesario) {
    alert('No tenés permiso para acceder a esta sección.');
    window.location.href = 'index.html';
  }
}

function cerrarSesion() {
  localStorage.removeItem('atletico_sesion');
  window.location.href = 'auth.html';
}
