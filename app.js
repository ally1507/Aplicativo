const template = document.createElement("template");
template.innerHTML = `
<style>
  /* :host hace referencia al propio elemento <article-card> */
  :host { display: block; }
 
  .card {
    width: 100%;
    background: #fff;
    border-radius: 14px;
    overflow: hidden;       /* para que la imagen no se salga del borde redondeado */
    border: 1px solid #e8e8e8;
    box-shadow: 0 2px 8px rgba(0,0,0,0.06);
    transition: transform 0.25s ease, box-shadow 0.25s ease;
    animation: cardIn 0.35s ease both; /* animación de entrada */
  }
 
  /* La tarjeta aparece suavemente desde abajo */
  @keyframes cardIn {
    from { opacity: 0; transform: translateY(14px) scale(0.97); }
    to   { opacity: 1; transform: translateY(0)    scale(1);    }
  }
 
  /* Al pasar el mouse la tarjeta sube un poco */
  .card:hover {
    transform: translateY(-5px);
    box-shadow: 0 8px 24px rgba(0,0,0,0.12);
  }
 
  .card img {
    width: 100%; height: 180px; object-fit: cover;
    display: block; background: #f3f3f3;
  }
 
  /* Si no hay imagen muestro este placeholder con un emoji */
  .card .placeholder {
    width: 100%; height: 180px; background: #f3f3f3;
    display: flex; align-items: center; justify-content: center;
    color: #bbb; font-size: 48px;
  }
 
  .card .content { padding: 16px; }
 
  .card h2 {
    margin: 0 0 8px; font-size: 17px; font-weight: 600; color: #1a1a1a;
    /* si el título es muy largo lo corto con "..." */
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }
 
  .card p {
    color: #666; font-size: 13px; margin: 0 0 14px; line-height: 1.55;
    /* limito la descripción a máximo 3 líneas */
    display: -webkit-box; -webkit-line-clamp: 3;
    -webkit-box-orient: vertical; overflow: hidden;
  }
 
  .card button {
    padding: 8px 16px; border: 1.5px solid #1a1a1a; background: transparent;
    color: #1a1a1a; border-radius: 8px; cursor: pointer; font-size: 12px;
    font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase;
    transition: background 0.15s, color 0.15s; font-family: inherit;
  }
  .card button:hover { background: #1a1a1a; color: #fff; }
</style>
 
<article class="card">
  <img src="" alt="" id="card-img" />
  <!-- El placeholder aparece si no hay imagen o si la URL falla -->
  <div class="placeholder" id="card-placeholder" 
  <div class="content">
    <h2 id="card-title"></h2>
    <p  id="card-desc"></p>
    <button id="card-btn"></button>
  </div>
</article>
`;
class ArticleCard extends HTMLElement {
  constructor() {
    super(); 
    this.attachShadow({ mode: "open" });
    // Clono el template y lo meto dentro del shadow DOM
    this.shadowRoot.appendChild(template.content.cloneNode(true));
  }


  connectedCallback() {
    // Leo los atributos que el usuario puso en el HTML >
    const imagen      = this.getAttribute("imagen")      || "";
    const titulo      = this.getAttribute("titulo")      || "Sin nombre";
    const descripcion = this.getAttribute("descripcion") || "Sin descripción";
    const boton       = this.getAttribute("boton")       || "Ver más";

    // Busco los elementos dentro del shadow noe en el principal
    const img         = this.shadowRoot.getElementById("card-img");
    const placeholder = this.shadowRoot.getElementById("card-placeholder");

    // Si hay imagen la cargo, si no muestro el placeholder
    if (imagen) {
      img.src = imagen;
      img.alt = titulo;
      // onerror si la imagen no carga
      img.onerror = () => {
        img.style.display = "none";
        placeholder.style.display = "flex";
      };
    } else {
      //  oculto la imagen y muestro el placeholder 
      img.style.display = "none";
      placeholder.style.display = "flex";
    }

    // Relleno el título, descripción y texto del botón
    this.shadowRoot.getElementById("card-title").textContent = titulo;
    this.shadowRoot.getElementById("card-desc").textContent  = descripcion;

    const btn = this.shadowRoot.getElementById("card-btn");
    btn.textContent = boton;
    // Al hacer click en el botón muestro un alert con el nombre del producto
    btn.addEventListener("click", () => alert("SELECCIONASTE: " + titulo));
  }
}
customElements.define("article-card", ArticleCard);        
let productos = []; // arreglo  en el inicio sin nada, aquí voy guardando cada producto

// Genero un id único para cada producto con la fecha y un número 
function generarId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

// Función para mostrar mensajes temporales en la pantalla (tipo "toast")
function mostrarToast(msg) {
  // Si el toast no existe lo creo la primera vez
  let t = document.getElementById("toast-msg");
  if (!t) {
    t = document.createElement("div");
    t.id = "toast-msg";
    t.style.cssText = `
      position:fixed;bottom:24px;left:50%;transform:translateX(-50%) translateY(60px);
      background:#1a1a1a;color:#fff;padding:9px 20px;border-radius:10px;
      font-size:13px;font-family:inherit;transition:transform .25s;z-index:9999;
      box-shadow:0 4px 16px rgba(0,0,0,.18);
    `;
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.style.transform = "translateX(-50%) translateY(0)";
  clearTimeout(t._timer);
  // se baja después de 2.4 segundos
  t._timer = setTimeout(() => {
    t.style.transform = "translateX(-50%) translateY(60px)";
  }, 2400);
}

// Todas las tarjetas en el contenedor del HTML se llaman cada vez que se agrega, elimina o limpio
function renderizarTarjetas() {
  const contenedor = document.getElementById("cards-container");
  const emptyEl    = document.getElementById("cards-empty");
  const badge      = document.getElementById("count-badge");

  // Elimino las tarjetas que ya estaban para volver a pintarlas todas
  contenedor.querySelectorAll(".card-wrapper").forEach(el => el.remove());

  // Actualizo el número del badge 
  if (badge) badge.textContent = productos.length;

  if (productos.length === 0) {
    emptyEl.style.display = "";
    return; 
  }
  emptyEl.style.display = "none";

  productos.forEach(p => {
    // poner el botón eliminar encima
    const wrapper = document.createElement("div");
    wrapper.className = "card-wrapper";
    wrapper.dataset.id = p.id; // guardo el id en el HTML como  data-id

    const card = document.createElement("article-card");
    card.setAttribute("imagen",      p.imagen || "");
    card.setAttribute("titulo",      p.titulo);
    card.setAttribute("descripcion", p.descripcion);
    card.setAttribute("boton",       "Ver más");

    // Botón de eliminar la X 
    const delBtn = document.createElement("button");
    delBtn.className = "delete-card-btn";
    delBtn.title = "Eliminar";
    delBtn.textContent = "✕";
    delBtn.addEventListener("click", () => {
      productos = productos.filter(x => x.id !== p.id); // filter devuelve un nuevo arreglo sin ese elemento
      renderizarTarjetas();
      mostrarToast("Producto eliminado");
    });

    // la x solo cuando me apro encima
    wrapper.addEventListener("mouseenter", () => delBtn.style.opacity = "1");
    wrapper.addEventListener("mouseleave", () => delBtn.style.opacity = "0");
    wrapper.appendChild(card);
    wrapper.appendChild(delBtn);
    contenedor.appendChild(wrapper);
  });
}
function actualizarPreview() {
  // Uso (?.) si el elemento no existe en el DOM
  const titulo      = (document.getElementById("inp-titulo")?.value || "").trim();
  const descripcion = (document.getElementById("inp-desc")?.value   || "").trim();
  const imagen      = (document.getElementById("inp-img")?.value    || "").trim();
  const panel       = document.getElementById("preview-panel");
  if (!panel) return;

  panel.innerHTML = ""; // limpio lo que había antes

  if (!titulo && !descripcion && !imagen) {
    panel.innerHTML = `<div class="preview-empty"><span>👁</span>Escribe arriba para ver la vista previa</div>`;
    return;
  }

  // Si hay algo escrito creo una tarjeta de previsualización
  const card = document.createElement("article-card");
  card.setAttribute("imagen",      imagen || "");
  card.setAttribute("titulo",      titulo || "Sin nombre");
  card.setAttribute("descripcion", descripcion || "Sin descripción");
  card.setAttribute("boton",       "Ver más");
  card.style.cssText = "width:100%;display:block";
  panel.appendChild(card);
}


//  BOOTSTRAP
document.addEventListener("DOMContentLoaded", () => {
  renderizarTarjetas();

  // actualizar en tiempo real
  ["inp-titulo", "inp-desc", "inp-img"].forEach(id => {
    document.getElementById(id)?.addEventListener("input", () => {
      document.getElementById(id).style.borderColor = "";
      actualizarPreview();
    });
  });

  document.getElementById("product-form")?.addEventListener("submit", e => {
    e.preventDefault(); 

    // quito espacios al inicio y al final
    const titulo      = document.getElementById("inp-titulo").value.trim();
    const descripcion = document.getElementById("inp-desc").value.trim();
    const imagen      = document.getElementById("inp-img").value.trim();

    // título y descripción son obligatorios
    let valido = true;
    [["inp-titulo", titulo], ["inp-desc", descripcion]].forEach(([id, val]) => {
      const el = document.getElementById(id);
      if (!val) {
        el.style.borderColor = "#e2483e"; // borde rojo si está vacío
        valido = false;
      } else {
        el.style.borderColor = "";
      }
    });

    // Si algún campo obligatorio falta no sigo
    if (!valido) { mostrarToast("Completa nombre y descripción"); return; }

    // Creo el objeto producto y lo coloco
    productos.push({ id: generarId(), titulo, descripcion, imagen });

    // tarjetas con el nuevo producto incluido
    renderizarTarjetas();

    // Limpio el formulario y actualizo la vista previa
    e.target.reset();      
    actualizarPreview();
    mostrarToast("Producto agregado ✓");
  });

  // Botón para vaciar toda la lista
  document.getElementById("btn-clear")?.addEventListener("click", () => {
    if (!productos.length) return; // si ya está vacío no hago nada
    productos = [];                // vacío el arreglo
    renderizarTarjetas();
    mostrarToast("Lista limpiada");
  });

});