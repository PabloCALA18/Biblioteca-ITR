// Datos iniciales
const libros = [
  { id: 1, titulo: "Los Hijos de la Esperanza", autor: "Martin Zanetti", portada: "https://tintalibre.com.ar/_admin/html/upload/libros/Los%20hijos%20de%20la%20esperanza%20-%20Tapa%2021-05-25_02.%20Tapa.jpg" },
  { id: 2, titulo: "Fisica", autor: "Jerry D. Wilson", portada: "https://sbslibreria.vtexassets.com/arquivos/ids/5066967/FE1kIw2uDC1Tr-GAzBeT4HHcPvE-.jpg?v=638853709991400000" },
  { id: 3, titulo: "La sangre manda", autor: "Stephen King", portada: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ2rJO2LT-qJuVIbTblz86OudBzgFPrTLq5ow&s" },
  { id: 4, titulo: "La Biblia", autor: "Varios", portada: "https://cdn.kobo.com/book-images/a6f1bc27-5099-4138-bc25-7daebdbe2821/1200/1200/False/biblia-reina-valera-1960-2.jpg" }
];

// Elementos del DOM
const catalogo = document.getElementById("catalogo");
const listaDevolucion = document.getElementById("lista-devolucion");
const listaHistorial = document.getElementById("lista-historial");
const formPedido = document.getElementById("form-pedido");
const formResena = document.getElementById("form-resena");
const listaResenas = document.getElementById("lista-resenas");
const selectPedido = document.getElementById("selectPedido");
const selectResena = document.getElementById("selectResena");

// Inicializar selects con libros
function llenarSelects() {
  libros.forEach(l => {
    const opt1 = document.createElement("option");
    opt1.value = l.id;
    opt1.textContent = l.titulo;
    selectPedido.appendChild(opt1);

    const opt2 = opt1.cloneNode(true);
    selectResena.appendChild(opt2);
  });
}
llenarSelects();

// Render catálogo
libros.forEach(libro => {
  const card = document.createElement("div");
  card.className = "book-card";
  card.innerHTML = `
    <img src="${libro.portada}" alt="${libro.titulo}">
    <h4>${libro.titulo}</h4>
    <p>${libro.autor}</p>
    <button onclick="pedirLibro(${libro.id})">Pedir</button>
  `;
  catalogo.appendChild(card);
});

// Pedir libro
function pedirLibro(id) {
  const libro = libros.find(l => l.id === id);
  let prestamos = JSON.parse(localStorage.getItem("prestamos")) || [];
  const fechaPrestamo = new Date().getTime();
  const devolucion = fechaPrestamo + 7 * 24 * 60 * 60 * 1000; // +7 días
  prestamos.push({ ...libro, devolucion });
  localStorage.setItem("prestamos", JSON.stringify(prestamos));
  mostrarDevoluciones();
  mostrarHistorial();
  alert(`Has pedido: ${libro.titulo}`);
}

// Mostrar devoluciones
function mostrarDevoluciones() {
  listaDevolucion.innerHTML = "";
  const prestamos = JSON.parse(localStorage.getItem("prestamos")) || [];
  const ahora = new Date().getTime();

  prestamos.forEach((p, i) => {
    const diasRestantes = Math.max(0, Math.ceil((p.devolucion - ahora) / (1000 * 60 * 60 * 24)));
    const div = document.createElement("div");
    div.className = "devol-card";
    div.innerHTML = `
      <img src="${p.portada}" alt="${p.titulo}">
      <h4>${p.titulo}</h4>
      <p>${diasRestantes} días restantes</p>
      <button onclick="devolverLibro(${i})">Devolver</button>
    `;
    listaDevolucion.appendChild(div);
  });
}

// Devolver libro individual
function devolverLibro(index) {
  let prestamos = JSON.parse(localStorage.getItem("prestamos")) || [];
  const devuelto = prestamos.splice(index, 1)[0];
  localStorage.setItem("prestamos", JSON.stringify(prestamos));
  mostrarDevoluciones();
  mostrarHistorial();
  alert(`Has devuelto: ${devuelto.titulo}`);
}

// Mostrar historial
function mostrarHistorial() {
  listaHistorial.innerHTML = "";
  const historial = JSON.parse(localStorage.getItem("prestamos")) || [];
  historial.forEach(l => {
    const div = document.createElement("div");
    div.className = "historial-item";
    div.innerHTML = `
      <img src="${l.portada}" alt="${l.titulo}">
      <span>${l.titulo} - ${l.autor}</span>
    `;
    listaHistorial.appendChild(div);
  });
}
mostrarDevoluciones();
mostrarHistorial();

// Pedido de libro
formPedido.addEventListener("submit", e => {
  e.preventDefault();
  const nombre = document.getElementById("nombre").value;
  const email = document.getElementById("email").value;
  const libroId = selectPedido.value;
  const mensaje = document.getElementById("mensaje").value;
  const libro = libros.find(l => l.id == libroId);

  console.log("Pedido enviado:", { nombre, email, libro: libro.titulo, mensaje });
  alert(`Pedido enviado por ${nombre} para el libro: ${libro.titulo} 📬`);
  formPedido.reset();
});

let puntajeSeleccionado = 0;

// ⭐ Selección de estrellas
document.querySelectorAll("#rating span").forEach(star => {
  star.addEventListener("click", () => {
    puntajeSeleccionado = star.dataset.value;

    // Resetear estilos
    document.querySelectorAll("#rating span").forEach(s => s.classList.remove("seleccionado"));

    // Marcar las estrellas elegidas
    star.classList.add("seleccionado");
    let hermano = star.nextElementSibling;
    while (hermano) {
      hermano.classList.add("seleccionado");
      hermano = hermano.nextElementSibling;
    }
  });
});

// 📌 Guardar reseña
formResena.addEventListener("submit", e => {
  e.preventDefault();
  const nombre = document.getElementById("nombreResena").value;
  const texto = document.getElementById("textoResena").value;
  const libroId = selectResena.value;
  const libro = libros.find(l => l.id == libroId);

  // Generar estrellas para mostrar
  let estrellasHTML = "⭐".repeat(puntajeSeleccionado);

  const div = document.createElement("div");
  div.innerHTML = `
    <p><strong>${nombre}</strong> sobre <em>${libro.titulo}</em>: ${texto} ${estrellasHTML}</p>
  `;
  listaResenas.appendChild(div);

  formResena.reset();
  puntajeSeleccionado = 0;
  document.querySelectorAll("#rating span").forEach(s => s.classList.remove("seleccionado"));
});
