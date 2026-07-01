const sesion = JSON.parse(localStorage.getItem("sesion"));
  if (!sesion) {
    window.location.href = "auth.html";
  } 
else{
  document.getElementById('navNombre').textContent = '👋 ' + sesion.nombre.split(' ')[0];
  activarTiempoDeConfirmacion();
  verificarNotificaciones();
}

