// ── DOM references ──
const loading         = document.getElementById("loading");
const errorMsg        = document.getElementById("error-msg");
const detailCard      = document.getElementById("detail-card");
const detailSprite    = document.getElementById("detail-sprite");
const detailName      = document.getElementById("detail-name");
const detailId        = document.getElementById("detail-id");
const detailHeight    = document.getElementById("detail-height");
const detailWeight    = document.getElementById("detail-weight");
const detailAbilities = document.getElementById("detail-abilities");
const detailStats     = document.getElementById("detail-stats");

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

// ── Read parameter configuration values ──
const params = new URLSearchParams(window.location.search);
const rawName = params.get("name") || "";
const name    = rawName.toLowerCase();

if (!isValidName(name)) {
  showError("No valid parameter trace discoverable. Re-enter via dashboard index directory.");
  showLoading(false);
} else {
  fetchPokemon(name);
}

function isValidName(name) {
  return (
    typeof name === "string" &&
    name.length > 0 &&
    name.length <= 50 &&
    /^[a-z0-9-]+$/.test(name)
  );
}

// ── Fetch Details ──
async function fetchPokemon(name) {
  try {
    const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${name}`);
    if (!res.ok) throw new Error(`Target profile "${name}" untraceable (${res.status})`);

    const data = await res.json();
    renderDetail(data);

  } catch (err) {
    showError("Critical interruption retrieving data. Please return to index dashboard.");
    console.error("[fetchPokemon]", err.message);
  } finally {
    showLoading(false);
  }
}

// ── Render structural views ──
function renderDetail(data) {
  document.title = `${data.name.toUpperCase()} | Full Logs`;

  const premiumArtwork = data.sprites.other?.['official-artwork']?.front_default || data.sprites.front_default;
  detailSprite.src      = premiumArtwork;
  detailSprite.alt      = data.name;
  detailName.textContent = data.name;
  detailId.textContent  = `#${String(data.id).padStart(3, '0')}`;
  detailHeight.textContent = `${data.height / 10} m`;
  detailWeight.textContent = `${data.weight / 10} kg`;

  const primaryType = data.types[0]?.type.name || 'normal';
  const palette = TYPE_COLORS[primaryType] || TYPE_COLORS.normal;

  // Mount lighting vectors dynamically inside detailed views
  const detailGlow = document.getElementById("detail-glow");
  if (detailGlow) {
    detailGlow.className = `absolute -right-16 -top-16 w-64 h-64 rounded-full blur-3xl opacity-25 pointer-events-none bg-gradient-to-br ${palette.glow}`;
  }

  // Generate high quality header type markers layout mapping
  const detailTypes = document.getElementById("detail-types");
  if (detailTypes) {
    detailTypes.innerHTML = "";
    data.types.forEach(typeObj => {
      const typeName = typeObj.type.name;
      const typePalette = TYPE_COLORS[typeName] || TYPE_COLORS.normal;
      const badge = document.createElement("span");
      badge.className = `${typePalette.bg} ${typePalette.text} ring-1 ring-inset ${typePalette.ring} text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full`;
      badge.textContent = typeName;
      detailTypes.appendChild(badge);
    });
  }

  // System Abilities layout compilation
  detailAbilities.innerHTML = "";
  data.abilities.forEach(item => {
    const tag = document.createElement("li");
    tag.textContent = item.ability.name;
    tag.className = "bg-gray-50 border border-gray-100 text-gray-700 text-sm font-bold px-3.5 py-1.5 rounded-xl capitalize";
    detailAbilities.appendChild(tag);
  });

  // Base Stats Chart Engine Compilation with Premium Color Gradients
  detailStats.innerHTML = "";
  data.stats.forEach(item => {
    const statName  = item.stat.name;
    const statValue = item.base_stat;
    const percent   = Math.min(100, Math.round((statValue / 255) * 100));

    const li = document.createElement("li");
    li.className = "flex items-center gap-4 text-sm";

    const label = document.createElement("span");
    label.textContent = statName === 'hp' ? 'HP' : statName.replace('-', ' ');
    label.className = "w-28 text-gray-400 font-bold uppercase tracking-wider text-[10px] shrink-0";

    const value = document.createElement("span");
    value.textContent = statValue;
    value.className = "w-10 text-right font-black text-gray-800 text-xs";

    const track = document.createElement("div");
    track.className = "flex-1 bg-gray-100 rounded-full h-2.5 overflow-hidden relative";

    const fill = document.createElement("div");
    fill.className = "bg-gradient-to-r from-blue-500 to-indigo-600 h-full rounded-full transition-all duration-1000 ease-out";
    fill.style.width = "0%"; // Triggers visual bar chart slide animation on component mount
    track.appendChild(fill);
    
    li.appendChild(label);
    li.appendChild(value);
    li.appendChild(track);
    detailStats.appendChild(li);

    // Frame delay trigger to kick-off chart animation transition sequences natively
    requestAnimationFrame(() => {
      setTimeout(() => {
        fill.style.width = `${percent}%`;
      }, 50);
    });
  });

  detailCard.classList.remove("hidden");
}

// ── UI helpers ──
function showLoading(state) {
  loading.classList.toggle("hidden", !state);
}

function showError(msg) {
  errorMsg.textContent = msg;
  errorMsg.classList.remove("hidden");
}