
const base = "https://pokeapi.co/api/v2/pokemon/";
const ids = Array.from({ length: 9 }, (_, i) => i + 1); 

let cache = []; 

function qs(sel) {
  return document.querySelector(sel);
}

function mostrarCargando(on) {
  qs("#loader").hidden = !on;
}

function ocultarError() {
  const a = qs("#alert");
  a.hidden = true;
  a.textContent = "";
}

function mostrarError(msg) {
  const a = qs("#alert");
  a.textContent = msg;
  a.hidden = false;
}

async function obtenerPokemon(id) {
  const res = await fetch(`${base}${id}`);
  if (!res.ok) throw new Error("Error de red");
  return res.json();
}

function normalizarPokemon(p) {
  const nombre = p.name;
  const numero = `#${String(p.id).padStart(3, "0")}`;

  const sprite =
    p.sprites?.other?.["official-artwork"]?.front_default ||
    p.sprites?.front_default ||
    "";

  const tipos = (p.types || []).map((t) => t.type.name);

  return { id: p.id, nombre, numero, sprite, tipos };
}

function renderCards(lista) {
  const grid = qs("#grid");
  grid.innerHTML = "";

  if (!lista.length) {
    grid.insertAdjacentHTML(
      "beforeend",
      `<div class="col-12">
        <div class="alert alert-warning mb-0">No hay resultados para tu búsqueda.</div>
      </div>`
    );
    return;
  }

  for (const p of lista) {
    const badges = p.tipos
      .map(
        (t) =>
          `<span class="badge bg-light text-secondary me-2 text-uppercase">${t}</span>`
      )
      .join("");

    grid.insertAdjacentHTML(
      "beforeend",
      `
      <div class="col-12 col-sm-6 col-lg-4">
        <div class="card h-100 shadow-sm">
          <img src="${p.sprite}" class="card-img-top p-4" alt="${p.nombre}">
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-center mb-2">
              <h5 class="card-title text-capitalize mb-0">${p.nombre}</h5>
              <span class="text-muted">${p.numero}</span>
            </div>
            <div>${badges}</div>
          </div>
        </div>
      </div>
      `
    );
  }
}

async function cargarPokedex() {
  ocultarError();
  mostrarCargando(true);

  try {
    const data = await Promise.all(ids.map(obtenerPokemon));
    cache = data.map(normalizarPokemon);
    renderCards(cache);
  } catch (e) {
    mostrarError("No fue posible obtener datos de la PokeAPI. Intenta nuevamente.");
    qs("#grid").innerHTML = "";
  } finally {
    mostrarCargando(false);
  }
}

function aplicarFiltro() {
  const term = qs("#search").value.trim().toLowerCase();

  if (!term) {
    renderCards(cache);
    return;
  }

  const filtrados = cache.filter((p) => p.nombre.toLowerCase().includes(term));
  renderCards(filtrados);
}

document.addEventListener("DOMContentLoaded", () => {
  qs("#search").addEventListener("input", aplicarFiltro);
  qs("#btnReload").addEventListener("click", () => {
    qs("#search").value = "";
    cargarPokedex();
  });

  cargarPokedex();
});
