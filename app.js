(() => {
  const data = window.CLUB_DATA;
  const $ = (selector) => document.querySelector(selector);
  const format = (value) => value == null ? "—" : new Intl.NumberFormat("da-DK").format(value);
  const initials = (name) => name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
  const portraitStyle = (item) => item.photo
    ? `background-image:url('${item.photo}');background-position:center;background-size:cover;background-repeat:no-repeat;`
    : "";
  const portrait = (item, className = "mini-portrait") => item.photo
    ? `<span class="${className}" role="img" aria-label="Spillerportræt af ${item.name}" style="${portraitStyle(item)}"></span>`
    : `<span class="${className} initials" aria-hidden="true">${initials(item.name)}</span>`;

  const sumMatches = data.appearances.reduce((sum, player) => sum + player.matches, 0);
  const scorer = data.appearances.find((player) => player.id === data.topScorerId);
  $("#sum-matches").textContent = format(sumMatches);
  $("#top-scorer-goals").textContent = format(scorer?.goals);
  $("#active-roster").textContent = format(data.rosterCount);
  $("#roster-count-large").textContent = format(data.rosterCount);
  $("#squad-total-value").textContent = `${format(data.squad.reduce((sum, player) => sum + player.value, 0))} C`;
  $("#updated-label").textContent = `OPDATERET ${new Date(`${data.updatedAt}T12:00:00`).toLocaleDateString("da-DK", { day: "numeric", month: "long", year: "numeric" }).toUpperCase()}`;
  $("#player-count").textContent = `${String(data.appearances.length).padStart(2, "0")} SPILLERE`;

  $("#appearances-list").innerHTML = [...data.appearances]
    .sort((a, b) => b.matches - a.matches)
    .map((player, index) => `<div class="appearance-row">
      <span class="player-cell"><span class="rank-number">${String(index + 1).padStart(2, "0")}</span>${portrait(player)}<span><strong>${player.name}</strong><small>${player.period}</small></span></span>
      <span class="matches">${format(player.matches)}</span>
      <span class="${player.goals == null ? "unknown" : ""}">${format(player.goals)}</span>
      <span class="${player.average == null ? "unknown" : ""}">${player.average == null ? "—" : player.average.toLocaleString("da-DK", { minimumFractionDigits: 1 })}</span>
    </div>`).join("");

  if (scorer) {
    $("#scorer-number").textContent = format(scorer.goals);
    $("#scorer-name").textContent = scorer.name;
    if (scorer.photo) $("#scorer-portrait").style.cssText = portraitStyle(scorer);
  }

  $("#homegrown-grid").innerHTML = data.homegrown.map((player) => `<article class="homegrown-card">
    ${portrait(player, "portrait")}
    <div><span class="card-rank">NR. ${String(player.rank).padStart(2, "0")} · EGEN AVL</span><h3>${player.name}</h3><p>${player.position}</p><div class="rating-badge"><strong>${player.rating}</strong><small>vurdering</small></div></div>
  </article>`).join("");

  $("#history-grid").innerHTML = data.histories.map((entry) => `<article class="history-card">
    <span class="history-date">${entry.date}</span><h3>${entry.player}</h3><p>${entry.detail}${entry.fee !== "—" ? ` · ${entry.fee}` : ""}</p>
    <div class="history-stats"><span>KAMPE<strong>${format(entry.matches)}</strong></span><span>MÅL<strong>${format(entry.goals)}</strong></span><span>SNIT<strong>${entry.average == null ? "—" : entry.average.toLocaleString("da-DK", { minimumFractionDigits: 1 })}</strong></span></div>
  </article>`).join("");

  const search = $("#squad-search");
  const sort = $("#squad-sort");
  const squadGrid = $("#squad-grid");
  let activePosition = "Alle";
  const renderSquad = () => {
    const query = search.value.trim().toLocaleLowerCase("da-DK");
    const visible = data.squad
      .filter((player) => activePosition === "Alle" || player.position === activePosition)
      .filter((player) => player.name.toLocaleLowerCase("da-DK").includes(query))
      .sort((a, b) => sort.value === "name" ? a.name.localeCompare(b.name, "da") : b.rating - a.rating);
    $("#squad-result-count").textContent = `${visible.length} AF ${data.squad.length} SPILLERE`;
    squadGrid.innerHTML = visible.length ? visible.map((player) => `<article class="squad-card">
      <div class="squad-card-head"><div class="squad-card-meta">${player.photo ? `<span class="squad-card-portrait" style="${portraitStyle(player)}"></span>` : ""}<span class="position-tag">${player.position}</span>${player.transferListed ? `<span class="sale-tag">TIL SALG</span>` : ""}</div><span class="rating-dot">${player.rating}</span></div>
      <h3>${player.name}</h3>
      <div class="squad-card-bottom"><span>VURDERING <strong>${player.rating}</strong></span><span>${player.transferListed ? "SALGSPRIS" : "VÆRDI"} <strong>${format(player.transferListed || player.value)} C</strong></span></div>
    </article>`).join("") : `<div class="empty-state">Ingen spillere matcher søgningen.</div>`;
  };
  search.addEventListener("input", renderSquad);
  sort.addEventListener("change", renderSquad);
  document.querySelectorAll(".filter-chip").forEach((button) => button.addEventListener("click", () => {
    activePosition = button.dataset.filter;
    document.querySelectorAll(".filter-chip").forEach((chip) => chip.classList.toggle("selected", chip === button));
    renderSquad();
  }));
  renderSquad();
})();
