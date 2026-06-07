import { initializeApp } from "https://www.gstatic.com/firebasejs/10.13.0/firebase-app.js";
import { 
  getFirestore, 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  serverTimestamp 
} from "https://www.gstatic.com/firebasejs/10.13.0/firebase-firestore.js";

// ==================== CONFIGURACIÓN DE FIREBASE ====================
const firebaseConfig = {
  apiKey: "AIzaSyBWiNXaat7ki2ZawOGL7zgUiWElBJtMXbo",
  authDomain: "sistema-reservas-covid.firebaseapp.com",
  projectId: "sistema-reservas-covid",
  storageBucket: "sistema-reservas-covid.firebasestorage.app",
  messagingSenderId: "386063502874",
  appId: "1:386063502874:web:7d04fd5708e1d04f7c4ba3"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// ==================== ELEMENTOS DEL DOM ====================
const formReserva = document.getElementById('reservaForm');
const formEvento = document.getElementById('eventoForm');
const eventoSelect = document.getElementById('evento');
const mensajeDiv = document.getElementById('mensaje');

// Cambiar entre pestañas
function mostrarTab(n) {
  document.querySelectorAll('.tab-content').forEach(tab => tab.style.display = 'none');
  document.getElementById('tab' + n).style.display = 'block';
  
  document.querySelectorAll('.tab-button').forEach(btn => btn.classList.remove('active'));
  document.querySelectorAll('.tab-button')[n].classList.add('active');
}

// ==================== CARGAR EVENTOS ====================
async function cargarEventos() {
  try {
    const q = query(collection(db, "eventos"));
    const querySnapshot = await getDocs(q);
    
    eventoSelect.innerHTML = '<option value="">Seleccione un evento...</option>';
    
    querySnapshot.forEach((doc) => {
      const e = doc.data();
      const option = document.createElement('option');
      option.value = doc.id;
      option.textContent = `${e.nombre} - ${e.fecha} ${e.hora} | ${e.lugar}`;
      eventoSelect.appendChild(option);
    });

    if (querySnapshot.empty) {
      eventoSelect.innerHTML = '<option value="">No hay eventos disponibles</option>';
    }
  } catch (error) {
    console.error("Error cargando eventos:", error);
    mensajeDiv.classList.add('error');
    mensajeDiv.textContent = "Error al cargar eventos";
  }
}

// ==================== GUARDAR NUEVO EVENTO ====================
async function guardarEvento(data) {
  try {
    await addDoc(collection(db, "eventos"), {
      nombre: data.nombre,
      fecha: data.fecha,
      hora: data.hora,
      lugar: data.lugar,
      tipo: data.tipo,
      aforoMaximo: parseInt(data.aforo),
      estado: "activo",
      fechaCreacion: serverTimestamp()
    });

    mensajeDiv.classList.add('success');
    mensajeDiv.classList.remove('error');
    mensajeDiv.innerHTML = `Evento creado exitosamente: <strong>${data.nombre}</strong>`;

    formEvento.reset();
    cargarEventos(); // Actualizar lista de eventos
  } catch (error) {
    console.error(error);
    mensajeDiv.classList.add('error');
    mensajeDiv.classList.remove('success');
    mensajeDiv.textContent = "❌ Error al guardar el evento";
  }
}

// ==================== GUARDAR RESERVA ====================
function generarAsiento() {
  const sectores = ['A', 'B', 'C', 'D', 'E'];
  const sector = sectores[Math.floor(Math.random() * sectores.length)];
  const fila = Math.floor(Math.random() * 30) + 1;
  const asientoNum = Math.floor(Math.random() * 50) + 1;
  return `Sector ${sector} - Fila ${fila} - Asiento ${asientoNum}`;
}

async function guardarReserva(data) {
  try {
    const asiento = generarAsiento();

    await addDoc(collection(db, "reservas"), {
      eventoId: data.eventoId,
      nombreCompleto: data.nombre,
      dpi: data.dpi,
      telefono: data.telefono,
      domicilio: data.domicilio,
      genero: data.genero,
      asiento: asiento,
      fechaReserva: serverTimestamp()
    });

    mensajeDiv.classList.add('success');
    mensajeDiv.classList.remove('error');
    mensajeDiv.innerHTML = `Reserva exitosa!<br><strong>Asiento asignado:</strong> ${asiento}`;

    formReserva.reset();
  } catch (error) {
    console.error(error);
    mensajeDiv.classList.add('error');
    mensajeDiv.classList.remove('success');
    mensajeDiv.textContent = "Error al realizar la reserva";
  }
}

// ==================== VALIDACIONES ====================
function validarDPI(dpi) {
  return /^\d{13}$/.test(dpi);
}

function validarTelefono(tel) {
  return /^\d{8}$/.test(tel);
}

// ==================== EVENT LISTENERS ====================

// Formulario de Reserva
formReserva.addEventListener('submit', async (e) => {
  e.preventDefault();

  const dpi = document.getElementById('dpi').value.trim();
  const telefono = document.getElementById('telefono').value.trim();

  if (!validarDPI(dpi)) {
    alert("El DPI debe tener exactamente 13 números");
    return;
  }
  if (!validarTelefono(telefono)) {
    alert("El teléfono debe tener exactamente 8 números");
    return;
  }

  const data = {
    eventoId: eventoSelect.value,
    nombre: document.getElementById('nombre').value.trim(),
    dpi: dpi,
    telefono: telefono,
    domicilio: document.getElementById('domicilio').value.trim(),
    genero: document.getElementById('genero').value
  };

  if (!data.eventoId) {
    alert("Por favor selecciona un evento");
    return;
  }

  await guardarReserva(data);
});


// Iniciar la aplicación
cargarEventos();
mostrarTab(0); // Mostrar por defecto la pestaña de reservas