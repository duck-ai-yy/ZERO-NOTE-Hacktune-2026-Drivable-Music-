const behaviorDefaults = {
  acceleration: "short futuristic rising whoosh, energetic, powerful, fast, clean vehicle interface",
  deceleration: "smooth descending tone, controlled, calm, soft braking feedback, clean vehicle interface",
  "left or right turn": "soft minimal electronic click, precise, subtle, rhythmic turn signal, vehicle interface",
  "speed warning threshold": "subtle warning pulse, tense but not scary, short, clear, safety alert",
  "cruise mode": "smooth steady ambient texture, calm, flowing, premium vehicle cabin",
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

const state = {
  lastSearch: null,
  modelDetails: {},
};

function checkedValues(name) {
  return $$(`input[name="${name}"]:checked`).map((input) => input.value);
}

function buildPromptText() {
  const behaviors = checkedValues("behavior");
  const characters = checkedValues("character");
  const behaviorText = behaviors.map((value) => behaviorDefaults[value]).join("; ");
  const characterText = characters.join(", ");
  const text = [
    behaviorText || "short vehicle interaction sound",
    characterText ? `sound character: ${characterText}` : "",
    "not full song if possible, useful as short interaction cue",
  ]
    .filter(Boolean)
    .join("; ");
  $("#prompt").value = text;
}

function metadataFilter() {
  const filter = {};
  const mood = $("#mood").value;
  const movement = $("#movement").value;
  const bpmMin = Number($("#bpmMin").value);
  if (mood) filter["MoodSimpleV2.tags"] = { $in: [mood] };
  if (movement) filter["MovementV2.tags"] = { $in: [movement] };
  if (bpmMin) filter["BpmV2.tag"] = { $gte: bpmMin };
  return filter;
}

function pretty(value) {
  return JSON.stringify(value, null, 2);
}

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function modelSummary(modelResponse) {
  const items = asArray(modelResponse?.data?.items);
  const chips = [];
  for (const item of items) {
    if (!item || !item.version) continue;
    if (Array.isArray(item.tags) && item.tags.length) {
      chips.push(`${item.version}: ${item.tags.slice(0, 4).join(", ")}`);
    } else if (item.tag !== undefined) {
      chips.push(`${item.version}: ${item.tag}`);
    } else if (item.description) {
      chips.push(`Description: ${item.description}`);
    }
  }
  return chips.slice(0, 10);
}

function renderResults(searchResponse) {
  const container = $("#results");
  const items = asArray(searchResponse?.data?.items);
  $("#resultMeta").textContent = `${items.length} result(s), ${searchResponse.durationMs || 0} ms`;

  if (!items.length) {
    container.innerHTML = '<div class="empty">No results yet. Try fewer filters or a broader prompt.</div>';
    return;
  }

  container.innerHTML = items
    .map((item, index) => {
      const track = item.track || {};
      const title = track.title || track.name || `Result ${index + 1}`;
      const score = typeof item.score === "number" ? item.score.toFixed(3) : "n/a";
      const audio = item.audioUrl
        ? `<audio controls src="${item.audioUrl}"></audio>`
        : '<p class="empty">No Jamendo audio URL found for this result.</p>';
      const link = item.audioUrl
        ? `<a class="open-link" href="${item.audioUrl}" target="_blank" rel="noreferrer">Open MP3</a>`
        : "";
      return `
        <article class="result" data-track-id="${track.id || ""}">
          <div class="result-title">
            <div>
              <h3>${escapeHtml(title)}</h3>
              <div class="track-id">${escapeHtml(track.id || "missing libtr id")}</div>
              <div class="track-id">Jamendo: ${escapeHtml(item.jamendoId || "unknown")}</div>
            </div>
            <div class="score">score ${score}</div>
          </div>
          ${audio}
          <div class="chips" id="chips-${index}"></div>
          <div class="result-actions">
            ${link}
            <button class="secondary" type="button" data-load-models="${track.id || ""}" data-index="${index}">Load tags</button>
          </div>
        </article>
      `;
    })
    .join("");
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

async function loadConfig() {
  const response = await fetch("/api/config");
  const config = await response.json();
  const status = $("#configStatus");
  status.textContent = config.hasApiKey ? "API key configured" : "Missing API key";
  status.classList.toggle("ok", config.hasApiKey);
  status.classList.toggle("bad", !config.hasApiKey);
}

async function searchSounds() {
  const button = $("#search");
  button.disabled = true;
  button.textContent = "Searching...";
  try {
    const body = {
      query: $("#prompt").value.trim(),
      metadataFilter: metadataFilter(),
      limit: Number($("#limit").value || 6),
    };
    const response = await fetch("/api/search", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await response.json();
    state.lastSearch = data;
    $("#searchApi").textContent = pretty(data);
    renderResults(data);
  } catch (error) {
    $("#results").innerHTML = `<div class="empty">${escapeHtml(error.message)}</div>`;
  } finally {
    button.disabled = false;
    button.textContent = "Search sounds";
  }
}

async function loadModels(trackId, index) {
  if (!trackId) return;
  const response = await fetch(`/api/models/${encodeURIComponent(trackId)}`);
  const data = await response.json();
  state.modelDetails[trackId] = data;
  $("#modelApi").textContent = pretty(data);
  const chips = modelSummary(data);
  const target = $(`#chips-${index}`);
  if (target) {
    target.innerHTML = chips.length
      ? chips.map((chip) => `<span class="chip">${escapeHtml(chip)}</span>`).join("")
      : '<span class="chip">No model tags returned</span>';
  }
}

document.addEventListener("click", (event) => {
  const modelButton = event.target.closest("[data-load-models]");
  if (modelButton) {
    modelButton.disabled = true;
    modelButton.textContent = "Loading tags...";
    loadModels(modelButton.dataset.loadModels, modelButton.dataset.index).finally(() => {
      modelButton.disabled = false;
      modelButton.textContent = "Load tags";
    });
  }
});

$("#buildPrompt").addEventListener("click", buildPromptText);
$("#search").addEventListener("click", searchSounds);
for (const input of $$('input[name="behavior"], input[name="character"], #mood, #movement, #bpmMin')) {
  input.addEventListener("change", buildPromptText);
}

buildPromptText();
loadConfig();
