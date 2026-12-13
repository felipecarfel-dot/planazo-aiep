/* =========================================================
   PLANAZO — LÓGICA PRINCIPAL
   Registro/Login, filtros, asistencia y privacidad.
   ========================================================= */

/* =========================================================
   1. BASE DE DATOS SIMULADA DE EVENTOS
   ========================================================= */

const events = [
  {
    id: 1,
    title: "Noche de Neón",
    place: "Club Subterráneo",
    location: "Bellavista",
    date: "2026-12-05",
    category: "Fiestas",
    emoji: "🎧",
    art: "art-party",
    description: "Una noche de música electrónica y nuevos encuentros.",
    friends: [
      { name: "Camila", visible: true },
      { name: "Diego", visible: true },
      { name: "Sofía", visible: false }
    ]
  },
  {
    id: 2,
    title: "Feria de Ilustración",
    place: "Patio Bellavista",
    location: "Bellavista",
    date: "2026-12-06",
    category: "Cultural",
    emoji: "🎨",
    art: "art-culture",
    description: "Conoce artistas locales y emprendimientos creativos.",
    friends: [
      { name: "Martín", visible: true },
      { name: "Vale", visible: true }
    ]
  },
  {
    id: 3,
    title: "Atardecer en la Terraza",
    place: "Terraza Central",
    location: "Providencia",
    date: "2026-12-07",
    category: "Bares",
    emoji: "🍹",
    art: "art-bar",
    description: "Música suave y una vista especial de la ciudad.",
    friends: [
      { name: "Javi", visible: false }
    ]
  },
  {
    id: 4,
    title: "Festival de Bandas",
    place: "Centro Cultural",
    location: "Centro",
    date: "2026-12-12",
    category: "Cultural",
    emoji: "🎸",
    art: "art-live",
    description: "Bandas emergentes en vivo durante toda la tarde.",
    friends: [
      { name: "Anto", visible: true },
      { name: "Nico", visible: true }
    ]
  },
  {
    id: 5,
    title: "Fiesta Retro 2000",
    place: "Sala Prisma",
    location: "Bellavista",
    date: "2026-12-13",
    category: "Fiestas",
    emoji: "🪩",
    art: "art-party",
    description: "Los clásicos de los 2000 en una pista para bailar.",
    friends: []
  },
  {
    id: 6,
    title: "Cine al Aire Libre",
    place: "Parque de las Esculturas",
    location: "Providencia",
    date: "2026-12-14",
    category: "Cultural",
    emoji: "🎬",
    art: "art-culture",
    description: "Una función bajo las estrellas.",
    friends: [
      { name: "Josefa", visible: true }
    ]
  },
  {
    id: 7,
    title: "Ruta de Bares",
    place: "Barrio Lastarria",
    location: "Lastarria",
    date: "2026-12-19",
    category: "Bares",
    emoji: "🥂",
    art: "art-bar",
    description: "Descubre distintos espacios del barrio.",
    friends: [
      { name: "Tomás", visible: true }
    ]
  },
  {
    id: 8,
    title: "Sesión Indie en Vivo",
    place: "Sala Horizonte",
    location: "Centro",
    date: "2026-12-20",
    category: "Fiestas",
    emoji: "🎤",
    art: "art-live",
    description: "Una sesión con artistas independientes.",
    friends: [
      { name: "Pía", visible: false },
      { name: "Benja", visible: true }
    ]
  }
];

/* =========================================================
   2. VARIABLES Y ESTADO DE LA APLICACIÓN
   ========================================================= */

let currentUser = JSON.parse(
  localStorage.getItem("planazoUser") || "null"
);

let attendingIds = JSON.parse(
  localStorage.getItem("planazoAttendance") || "[]"
);

let authMode = "login";

const eventGrid = document.getElementById("eventGrid");
const resultCount = document.getElementById("resultCount");
const authModal = document.getElementById("authModal");

/* Guarda los datos del usuario en localStorage */
function saveUser() {
  localStorage.setItem(
    "planazoUser",
    JSON.stringify(currentUser)
  );
}

/* Guarda los eventos confirmados por el usuario */
function saveAttendance() {
  localStorage.setItem(
    "planazoAttendance",
    JSON.stringify(attendingIds)
  );
}

/* =========================================================
   3. FORMATO DE FECHAS
   ========================================================= */

function formatDate(dateString) {
  return new Date(dateString + "T12:00:00")
    .toLocaleDateString("es-CL", {
      weekday: "short",
      day: "numeric",
      month: "short"
    });
}

/* =========================================================
   4. BUSCADOR Y FILTROS
   ========================================================= */

function renderEvents() {

  const query = document
    .getElementById("searchInput")
    .value.trim().toLowerCase();

  const location = document
    .getElementById("locationFilter").value;

  const date = document
    .getElementById("dateFilter").value;

  const category = document
    .getElementById("categoryFilter").value;

  const filteredEvents = events.filter(event => {

    const matchesQuery =
      !query ||
      `${event.title} ${event.place} ${event.location} ${event.description}`
        .toLowerCase()
        .includes(query);

    const matchesLocation =
      !location || event.location === location;

    const matchesDate =
      !date || event.date === date;

    const matchesCategory =
      !category || event.category === category;

    return (
      matchesQuery &&
      matchesLocation &&
      matchesDate &&
      matchesCategory
    );
  });

  resultCount.textContent =
    `${filteredEvents.length} eventos encontrados`;

  if (filteredEvents.length === 0) {
    eventGrid.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🔍</div>
        <h3>No encontramos eventos</h3>
        <p>Prueba con otros filtros de búsqueda.</p>
      </div>
    `;
    return;
  }

  eventGrid.innerHTML = filteredEvents.map((event, index) => {

    const visibleFriends = event.friends.filter(
      friend => friend.visible
    );

    const isAttending = attendingIds.includes(event.id);

    const friendAvatars = visibleFriends
      .slice(0, 3)
      .map((friend, friendIndex) => `
        <span
          class="avatar avatar-${friendIndex + 1}"
          title="${friend.name}"
        >
          ${friend.name.charAt(0)}
        </span>
      `)
      .join("");

    const friendsMessage = visibleFriends.length
      ? `${visibleFriends.length} amigos asistirán`
      : "Aún no hay amigos visibles";

    const privacyMessage =
      isAttending &&
      currentUser &&
      !currentUser.shareAttendance
        ? "Tu asistencia es privada"
        : "🔒 Tú controlas tu privacidad";

    return `
      <article
        class="event-card"
        style="animation-delay:${index * 55}ms"
      >
        <div class="event-art ${event.art}">
          <div class="event-art-content">
            <span class="category-pill">
              ${event.category}
            </span>

            <span class="event-emoji">
              ${event.emoji}
            </span>
          </div>
        </div>

        <div class="event-content">
          <div class="event-date">
            ● ${formatDate(event.date)}
          </div>

          <h3>${event.title}</h3>

          <div class="event-location">
            📍 ${event.place} · ${event.location}
          </div>

          <p class="event-description">
            ${event.description}
          </p>

          <div class="friends">
            <div class="avatars">
              ${friendAvatars}
            </div>

            <span>${friendsMessage}</span>
          </div>

          <div class="card-actions">
            <button
              class="btn ${isAttending ? "btn-attending" : "btn-primary"}"
              data-event-id="${event.id}"
              type="button"
            >
              ${isAttending ? "✓ Asistiré" : "Asistiré"}
            </button>

            <span class="privacy-hint ${isAttending && currentUser && !currentUser.shareAttendance ? "private" : ""}">
              ${privacyMessage}
            </span>
          </div>
        </div>
      </article>
    `;

  }).join("");
}

/* =========================================================
   5. REGISTRO E INICIO DE SESIÓN
   ========================================================= */

function openAuthModal(mode = "login") {
  setAuthMode(mode);
  authModal.classList.add("open");
}

function closeAuthModal() {
  authModal.classList.remove("open");
}

function setAuthMode(mode) {

  authMode = mode;

  const registering = mode === "register";

  document.getElementById("loginTab")
    .classList.toggle("active", !registering);

  document.getElementById("registerTab")
    .classList.toggle("active", registering);

  document.getElementById("nameField").hidden =
    !registering;

  document.getElementById("privacyOption").hidden =
    !registering;

  document.getElementById("authTitle").textContent =
    registering ? "Crea tu cuenta" : "¡Qué bueno verte!";

  document.getElementById("authIntro").textContent =
    registering
      ? "Únete para descubrir eventos y compartir tus planes."
      : "Inicia sesión para confirmar tu asistencia.";

  document.getElementById("submitAuth").textContent =
    registering ? "Crear cuenta" : "Entrar a Planazo";
}

function updateNavigation() {

  if (currentUser) {

    document.getElementById("userLabel").textContent =
      `Hola, ${currentUser.name}`;

    document.getElementById("authButton").textContent =
      "Cerrar sesión";

  } else {

    document.getElementById("userLabel").textContent =
      "Descubre panoramas cerca de ti";

    document.getElementById("authButton").textContent =
      "Iniciar sesión";
  }
}

/* Procesamiento del formulario de autenticación */
document.getElementById("authForm")
  .addEventListener("submit", event => {

    event.preventDefault();

    const email = document
      .getElementById("emailInput")
      .value.trim().toLowerCase();

    const password = document
      .getElementById("passwordInput").value;

    const registering = authMode === "register";

    if (registering) {

      const name = document
        .getElementById("nameInput").value.trim();

      if (!name) {
        showToast("Ingresa tu nombre.");
        return;
      }

      currentUser = {
        name: name,
        email: email,
        shareAttendance:
          document.getElementById("privacyInput").checked
      };

      saveUser();

      showToast("¡Cuenta creada correctamente!");

    } else {

      const savedUser = JSON.parse(
        localStorage.getItem("planazoUser") || "null"
      );

      if (savedUser && savedUser.email === email) {

        currentUser = savedUser;

      } else {

        currentUser = {
          name: email.split("@")[0],
          email: email,
          shareAttendance: true
        };

        saveUser();
      }

      showToast("Sesión iniciada correctamente.");
    }

    updateNavigation();
    closeAuthModal();
    renderEvents();

    document.getElementById("authForm").reset();
  });

/* =========================================================
   6. CONFIRMACIÓN DE ASISTENCIA
   ========================================================= */

eventGrid.addEventListener("click", event => {

  const button = event.target.closest(
    "button[data-event-id]"
  );

  if (!button) return;

  if (!currentUser) {

    showToast("Inicia sesión para confirmar asistencia.");

    openAuthModal("login");

    return;
  }

  const eventId = Number(button.dataset.eventId);

  if (attendingIds.includes(eventId)) {

    attendingIds = attendingIds.filter(
      id => id !== eventId
    );

    showToast("Quitaste tu confirmación.");

  } else {

    attendingIds.push(eventId);

    showToast(
      currentUser.shareAttendance
        ? "¡Asistencia confirmada!"
        : "Asistencia confirmada. Tu actividad es privada."
    );
  }

  saveAttendance();
  renderEvents();
});

/* =========================================================
   7. INTERACCIÓN CON FILTROS
   ========================================================= */

[
  "searchInput",
  "locationFilter",
  "dateFilter",
  "categoryFilter"
].forEach(id => {

  document.getElementById(id)
    .addEventListener("input", renderEvents);

  document.getElementById(id)
    .addEventListener("change", renderEvents);

});

/* Limpiar todos los filtros */
document.getElementById("clearFilters")
  .addEventListener("click", () => {

    document.getElementById("searchInput").value = "";
    document.getElementById("locationFilter").value = "";
    document.getElementById("dateFilter").value = "";
    document.getElementById("categoryFilter").value = "";

    renderEvents();
  });

/* =========================================================
   8. NAVEGACIÓN Y CIERRE DE SESIÓN
   ========================================================= */

document.getElementById("authButton")
  .addEventListener("click", () => {

    if (currentUser) {

      currentUser = null;

      localStorage.removeItem("planazoUser");

      updateNavigation();
      renderEvents();

      showToast("Sesión cerrada.");

    } else {

      openAuthModal("login");
    }
  });

document.getElementById("loginTab")
  .addEventListener("click", () => setAuthMode("login"));

document.getElementById("registerTab")
  .addEventListener("click", () => setAuthMode("register"));

document.getElementById("closeModal")
  .addEventListener("click", closeAuthModal);

authModal.addEventListener("click", event => {
  if (event.target === authModal) {
    closeAuthModal();
  }
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    closeAuthModal();
  }
});

/* =========================================================
   9. MENSAJES DE CONFIRMACIÓN
   ========================================================= */

let toastTimeout;

function showToast(message) {

  const toast = document.getElementById("toast");

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimeout);

  toastTimeout = setTimeout(() => {
    toast.classList.remove("show");
  }, 2800);
}

/* =========================================================
   10. INICIALIZACIÓN DEL SISTEMA
   ========================================================= */

updateNavigation();
renderEvents();