// ── DOM references ──
const grid        = document.getElementById("pokemon-grid");
const loading     = document.getElementById("loading");
const errorMsg    = document.getElementById("error-msg");
const pagination  = document.getElementById("pagination");
const prevBtn     = document.getElementById("prev-btn");
const nextBtn     = document.getElementById("next-btn");
const pageInfo    = document.getElementById("page-info");
const searchInput = document.getElementById("search-input");

const modal          = document.getElementById("pokemon-modal");
const modalClose     = document.getElementById("modal-close");
const modalLink      = document.getElementById("modal-open-link");
const modalSprite    = document.getElementById("modal-sprite");
const modalName      = document.getElementById("modal-name");
const modalHeight    = document.getElementById("modal-height");
const modalWeight    = document.getElementById("modal-weight");
const modalAbilities = document.getElementById("modal-abilities");

// ── Global Architectural Design Palettes ──
const TYPE_COLORS = {
  normal:   { bg: 'bg-slate-100',      text: 'text-slate-600',    ring: 'ring-slate-200',    glow: 'from-slate-300 to-transparent' },
  fire:     { bg: 'bg-orange-50',     text: 'text-orange-600',   ring: 'ring-orange-200',   glow: 'from-orange-400 to-transparent' },
  water:    { bg: 'bg-blue-50',       text: 'text-blue-600',     ring: 'ring-blue-200',     glow: 'from-blue-400 to-transparent' },
  grass:    { bg: 'bg-emerald-50',    text: 'text-emerald-600',  ring: 'ring-emerald-200',  glow: 'from-emerald-400 to-transparent' },
  electric: { bg: 'bg-amber-50',      text: 'text-amber-600',    ring: 'ring-amber-200',    glow: 'from-amber-400 to-transparent' },
  ice:      { bg: 'bg-cyan-50',       text: 'text-cyan-600',     ring: 'ring-cyan-200',     glow: 'from-cyan-300 to-transparent' },
  fighting: { bg: 'bg-red-50',        text: 'text-red-600',      ring: 'ring-red-200',      glow: 'from-red-400 to-transparent' },
  poison:   { bg: 'bg-purple-50',     text: 'text-purple-600',   ring: 'ring-purple-200',   glow: 'from-purple-400 to-transparent' },
  ground:   { bg: 'bg-yellow-50',     text: 'text-yellow-700',   ring: 'ring-yellow-200',   glow: 'from-yellow-500 to-transparent' },
  flying:   { bg: 'bg-indigo-50',     text: 'text-indigo-600',   ring: 'ring-indigo-200',   glow: 'from-indigo-400 to-transparent' },
  psychic:  { bg: 'bg-pink-50',       text: 'text-pink-600',     ring: 'ring-pink-200',     glow: 'from-pink-400 to-transparent' },
  bug:      { bg: 'bg-lime-50',       text: 'text-lime-600',     ring: 'ring-lime-200',     glow: 'from-lime-400 to-transparent' },
  rock:     { bg: 'bg-stone-100',     text: 'text-stone-700',    ring: 'ring-stone-200',    glow: 'from-stone-400 to-transparent' },
  ghost:    { bg: 'bg-violet-50',     text: 'text-violet-600',   ring: 'ring-violet-200',   glow: 'from-violet-400 to-transparent' },
  dragon:   { bg: 'bg-teal-50',       text: 'text-teal-600',     ring: 'ring-teal-200',     glow: 'from-teal-400 to-transparent' },
  dark:     { bg: 'bg-neutral-100',   text: 'text-neutral-700',  ring: 'ring-neutral-200',  glow: 'from-neutral-500 to-transparent' },
  steel:    { bg: 'bg-zinc-100',      text: 'text-zinc-600',     ring: 'ring-zinc-200',     glow: 'from-zinc-400 to-transparent' },
  fairy:    { bg: 'bg-rose-50',       text: 'text-rose-600',     ring: 'ring-rose-200',     glow: 'from-rose-400 to-transparent' },
};

// ── State ──
const LIMIT = 20;
let offset  = 0;
let total   = 0;
let pageCachedDetails = []; // Caches high fidelity item values for fast interactive local filtration profiles

// ── Initialise ──
fetchList();
setupSearchEngine();

// ── Setup Search Engine ──
function setupSearchEngine() {
  searchInput.addEventListener("input", (e) => {
    const query = e.target.value.toLowerCase().trim();
    const filtered = pageCachedDetails.filter(pokemon => 
      pokemon.name.toLowerCase().includes(query) || 
      String(pokemon.id).includes(query)
    );
    renderGrid(filtered);
  });
}

// ── Fetch Pokemon list ──
async function fetchList() {
  showLoading(true);
  clearError();
  grid.classList.add("hidden");

  try {
    const res = await fetch(
      `https://pokeapi.co/api/v2/pokemon?limit=${LIMIT}&offset=${offset}`
    );

    if (!res.ok) throw new Error(`Failed to load list (${res.status})`);

    const data = await res.json();
    total = data.count;

    // Advanced parallel resolution pattern to retrieve complete object profiles inside the directory load event
    const profilesPromises = data.results.map(item => fetch(item.url).then(r => r.json()));
    pageCachedDetails = await Promise.all(profilesPromises);

    // Reset filtering visual state on page transitions
    searchInput.value = "";

    renderGrid(pageCachedDetails);
    updatePagination();

  } catch (err) {
    showError("Could not load Pokemon list. Please check your connection.");
    console.error("[fetchList]", err.message);
  } finally {
    showLoading(false);
  }
}

// ── Render the grid of cards ──
function renderGrid(pokemonList) {
  grid.innerHTML = "";

  if (pokemonList.length === 0) {
    const fallback = document.createElement("div");
    fallback.className = "col-span-full text-center py-12 text-sm font-semibold text-gray-400 tracking-tight";
    fallback.textContent = "No match discovered on this catalog index page.";
    grid.appendChild(fallback);
    grid.classList.remove("hidden");
    return;
  }

  pokemonList.forEach((pokemon, index) => {
    const id = pokemon.id;
    const primaryType = pokemon.types[0]?.type.name || 'normal';
    const palette = TYPE_COLORS[primaryType] || TYPE_COLORS.normal;
    const sprite = pokemon.sprites.other?.['official-artwork']?.front_default || pokemon.sprites.front_default;

    const card = document.createElement("div");
    // Strict visual specifications match (h-[340px], premium shadows, group hover scaling transitions)
    card.className = [
      "bg-white rounded-2xl p-4 border border-gray-100 relative overflow-hidden flex flex-col h-[340px] justify-between cursor-pointer",
      "shadow-[0_8px_30px_rgb(0,0,0,0.02)] hover:shadow-[0_16px_40px_rgb(0,0,0,0.06)] hover:-translate-y-1.5 transition-all duration-300 group",
      "animate-card"
    ].join(" ");
    
    // Staggered custom delay calculations
    card.style.animationDelay = `${(index % 20) * 0.04}s`;

    // High Fidelity Background Glow Effect layer
    const glowCircle = document.createElement("div");
    glowCircle.className = `absolute -right-8 -top-8 w-40 h-40 rounded-full blur-2xl opacity-25 bg-gradient-to-br ${palette.glow} pointer-events-none`;
    card.appendChild(glowCircle);

    // Interactive Layout structural wrapper
    const layoutWrapper = document.createElement("div");
    layoutWrapper.className = "relative z-10 flex flex-col h-full justify-between w-full";

    // Top Content Block
    const topBlock = document.createElement("div");
    topBlock.className = "flex flex-col items-center text-center";

    const img = document.createElement("img");
    img.src = sprite;
    img.alt = pokemon.name;
    img.className = "w-24 h-24 drop-shadow-xl group-hover:scale-110 group-hover:-translate-y-1.5 transition-all duration-300 object-contain";
    topBlock.appendChild(img);

    const num = document.createElement("p");
    num.textContent = `#${String(id).padStart(3, '0')}`;
    num.className = "text-[10px] font-bold text-gray-400 tracking-wider mt-3 uppercase";
    topBlock.appendChild(num);

    const name = document.createElement("h3");
    name.textContent = pokemon.name;
    name.className = "text-base font-extrabold text-gray-900 capitalize tracking-tight mt-0.5";
    topBlock.appendChild(name);

    // Dynamic mapped pills/badges elements layout
    const badgesLayout = document.createElement("div");
    badgesLayout.className = "flex flex-wrap justify-center gap-1 mt-2.5";
    pokemon.types.forEach(typeObj => {
      const typeName = typeObj.type.name;
      const typePalette = TYPE_COLORS[typeName] || TYPE_COLORS.normal;
      
      const badge = document.createElement("span");
      badge.className = `${typePalette.bg} ${typePalette.text} ring-1 ring-inset ${typePalette.ring} text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full`;
      badge.textContent = typeName;
      badgesLayout.appendChild(badge);
    });
    topBlock.appendChild(badgesLayout);
    layoutWrapper.appendChild(topBlock);

    // Bottom Parameters Stats Footer (Glassmorphic Pills)
    const footerBlock = document.createElement("div");
    footerBlock.className = "grid grid-cols-2 gap-2 mt-auto w-full";

    const heightContainer = document.createElement("div");
    heightContainer.className = "bg-gray-50/70 backdrop-blur-sm rounded-xl p-2.5 text-center border border-gray-100/50";
    heightContainer.innerHTML = `
      <span class="block text-[9px] font-bold text-gray-400 uppercase tracking-wider">Height</span>
      <span class="text-xs font-black text-gray-800">${pokemon.height / 10} m</span>
    `;

    const weightContainer = document.createElement("div");
    weightContainer.className = "bg-gray-50/70 backdrop-blur-sm rounded-xl p-2.5 text-center border border-gray-100/50";
    weightContainer.innerHTML = `
      <span class="block text-[9px] font-bold text-gray-400 uppercase tracking-wider">Weight</span>
      <span class="text-xs font-black text-gray-800">${pokemon.weight / 10} kg</span>
    `;

    footerBlock.appendChild(heightContainer);
    footerBlock.appendChild(weightContainer);
    layoutWrapper.appendChild(footerBlock);

    card.appendChild(layoutWrapper);
    card.addEventListener("click", () => openModal(pokemon));
    grid.appendChild(card);
  });

  grid.classList.remove("hidden");
}

// ── Pagination controls ──
function updatePagination() {
  const currentPage = Math.floor(offset / LIMIT) + 1;
  const totalPages  = Math.ceil(total / LIMIT);

  const startEntry = offset + 1;
  const endEntry = Math.min(offset + LIMIT, total);

  pageInfo.textContent = `Showing ${startEntry} to ${endEntry} of ${total} logs`;
  prevBtn.disabled = offset === 0;
  nextBtn.disabled = offset + LIMIT >= total;

  pagination.classList.remove("hidden");
}

prevBtn.addEventListener("click", () => {
  offset = Math.max(0, offset - LIMIT);
  fetchList();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

nextBtn.addEventListener("click", () => {
  offset += LIMIT;
  fetchList();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// ── Modal Controller (Instant Profile Mount from Memory Buffer) ──
function openModal(pokemon) {
  const primaryType = pokemon.types[0]?.type.name || 'normal';
  const palette = TYPE_COLORS[primaryType] || TYPE_COLORS.normal;

  const modalGlow = document.getElementById("modal-glow");
  if (modalGlow) {
    modalGlow.className = `absolute -right-12 -top-12 w-48 h-48 rounded-full blur-3xl opacity-25 pointer-events-none bg-gradient-to-br ${palette.glow}`;
  }

  modalSprite.src         = pokemon.sprites.other?.['official-artwork']?.front_default || pokemon.sprites.front_default;
  modalSprite.alt         = pokemon.name;
  
  const modalId = document.getElementById("modal-id");
  if (modalId) modalId.textContent = `#${String(pokemon.id).padStart(3, '0')}`;
  
  modalName.textContent   = pokemon.name;
  modalHeight.textContent = `${pokemon.height / 10} m`;
  modalWeight.textContent = `${pokemon.weight / 10} kg`;

  const modalTypes = document.getElementById("modal-types");
  if (modalTypes) {
    modalTypes.innerHTML = "";
    pokemon.types.forEach(typeObj => {
      const typeName = typeObj.type.name;
      const typePalette = TYPE_COLORS[typeName] || TYPE_COLORS.normal;
      const badge = document.createElement("span");
      badge.className = `${typePalette.bg} ${typePalette.text} ring-1 ring-inset ${typePalette.ring} text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full`;
      badge.textContent = typeName;
      modalTypes.appendChild(badge);
    });
  }

  modalAbilities.innerHTML = "";
  pokemon.abilities.forEach(item => {
    const tag = document.createElement("li");
    tag.textContent = item.ability.name;
    tag.className = "bg-gray-50 border border-gray-100 text-gray-700 text-[11px] font-bold px-2.5 py-1 rounded-lg capitalize";
    modalAbilities.appendChild(tag);
  });

  modalLink.href = `pokemon.html?name=${pokemon.name}`;
  modal.showModal();
}

modalClose.addEventListener("click", () => modal.close());
modal.addEventListener("click", (e) => {
  if (e.target === modal) modal.close();
});

// ── UI helpers ──
function showLoading(state) {
  loading.classList.toggle("hidden", !state);
}

function showError(msg) {
  errorMsg.textContent = msg;
  errorMsg.classList.remove("hidden");
}

function clearError() {
  errorMsg.textContent = "";
  errorMsg.classList.add("hidden");
}