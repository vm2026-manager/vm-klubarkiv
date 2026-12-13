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

  const clubHistory = window.CLUB_HISTORY;
  if (clubHistory?.seasons?.length) {
    const seasons = clubHistory.seasons;
    const years = [...new Set(seasons.map((item) => item.season.slice(0, 4)))];
    const yearSelect = $("#season-year-select");
    const seasonSearch = $("#season-search");
    const seasonRows = $("#season-rows");
    const seasonPageSize = 20;
    let activeYear = "all";
    let seasonPage = 0;
    const bestSeason = seasons.reduce((best, item) => item.position < best.position ? item : best, seasons[0]);
    const latestSeason = seasons[seasons.length - 1];
    $("#season-total").textContent = format(seasons.length);
    $("#season-best-place").textContent = `Nr. ${format(bestSeason.position)}`;
    $("#season-best-league").textContent = `${bestSeason.league} · ${bestSeason.season}`;
    $("#season-latest-place").textContent = `Nr. ${format(latestSeason.position)}`;
    $("#season-latest-label").textContent = `${latestSeason.league} · ${latestSeason.season}`;
    $("#club-biggest-win").textContent = clubHistory.records.biggestWin;
    $("#club-biggest-loss").textContent = clubHistory.records.biggestLoss;
    $("#club-most-goals").textContent = clubHistory.records.mostGoalsInMatch;
    yearSelect.innerHTML = `<option value="all">Alle år</option>${years.map((year) => `<option value="${year}">${year}</option>`).join("")}`;

    const renderSeasonChart = () => {
      const visible = activeYear === "all" ? seasons : seasons.filter((item) => item.season.startsWith(`${activeYear}-`));
      const maxPosition = Math.max(...visible.map((item) => item.position), 1);
      const width = 1000;
      const height = 220;
      const left = 34;
      const right = 12;
      const top = 14;
      const bottom = 32;
      const plotWidth = width - left - right;
      const plotHeight = height - top - bottom;
      const x = (index) => left + (visible.length < 2 ? plotWidth / 2 : index / (visible.length - 1) * plotWidth);
      const y = (position) => top + (position - 1) / Math.max(1, maxPosition - 1) * plotHeight;
      const points = visible.map((item, index) => `${x(index)},${y(item.position)}`).join(" ");
      const ticks = [...new Set([1, Math.ceil(maxPosition / 3), Math.ceil(maxPosition * 2 / 3), maxPosition])].sort((a, b) => a - b);
      const grid = ticks.map((tick) => `<line x1="${left}" x2="${width - right}" y1="${y(tick)}" y2="${y(tick)}" class="season-grid-line"/><text x="${left - 9}" y="${y(tick) + 3}" text-anchor="end" class="season-axis-label">${tick}</text>`).join("");
      const dots = visible.map((item, index) => `<circle cx="${x(index)}" cy="${y(item.position)}" r="${visible.length > 100 ? 2 : 3.5}" class="season-dot"><title>${item.season} · ${item.league} · nr. ${item.position} · ${item.goals > 0 ? "+" : ""}${item.goals} mål · ${item.points} point</title></circle>`).join("");
      const firstYear = visible[0].season.slice(0, 4);
      const lastYear = visible[visible.length - 1].season.slice(0, 4);
      $("#season-chart").innerHTML = `<svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" aria-hidden="true">${grid}<polyline points="${points}" class="season-line"/>${dots}<text x="${left}" y="${height - 7}" class="season-axis-label">${visible[0].season}</text><text x="${width - right}" y="${height - 7}" text-anchor="end" class="season-axis-label">${visible[visible.length - 1].season}</text></svg><div class="season-chart-caption">${visible.length} sæsoner · ${firstYear}${firstYear === lastYear ? "" : `–${lastYear}`}</div>`;
    };

    const renderSeasonTable = () => {
      const query = seasonSearch.value.trim().toLocaleLowerCase("da-DK");
      const filtered = seasons.filter((item) => (activeYear === "all" || item.season.startsWith(`${activeYear}-`)) && `${item.season} ${item.league}`.toLocaleLowerCase("da-DK").includes(query)).slice().reverse();
      const pageCount = Math.max(1, Math.ceil(filtered.length / seasonPageSize));
      seasonPage = Math.min(seasonPage, pageCount - 1);
      const start = seasonPage * seasonPageSize;
      const page = filtered.slice(start, start + seasonPageSize);
      $("#season-row-count").textContent = `${format(filtered.length)} sæsoner${query ? " fundet" : ""}`;
      $("#season-page-label").textContent = filtered.length ? `Viser ${format(start + 1)}–${format(Math.min(start + seasonPageSize, filtered.length))} af ${format(filtered.length)}` : "Ingen sæsoner";
      $("#season-prev").disabled = seasonPage <= 0;
      $("#season-next").disabled = seasonPage >= pageCount - 1;
      seasonRows.innerHTML = page.length ? page.map((item) => `<tr><td class="season-code">${item.season}</td><td>${item.league}</td><td>${format(item.position)}</td><td class="${item.goals >= 0 ? "goal-positive" : "goal-negative"}">${item.goals > 0 ? "+" : ""}${format(item.goals)}</td><td>${format(item.points)}</td></tr>`).join("") : `<tr><td colspan="5" class="ledger-empty">Ingen sæsoner matcher søgningen.</td></tr>`;
    };
    const updateSeasons = () => { seasonPage = 0; renderSeasonChart(); renderSeasonTable(); };
    yearSelect.addEventListener("change", () => { activeYear = yearSelect.value; updateSeasons(); });
    seasonSearch.addEventListener("input", () => { seasonPage = 0; renderSeasonTable(); });
    $("#season-prev").addEventListener("click", () => { seasonPage -= 1; renderSeasonTable(); });
    $("#season-next").addEventListener("click", () => { seasonPage += 1; renderSeasonTable(); });
    updateSeasons();
  }

  const archive = window.CLUB_ARCHIVE;
  if (archive) {
    $("#club-snapshot-grid").innerHTML = archive.snapshots.map((item) => `<article class="club-snapshot-card">
      <span class="archive-date">${item.date}</span><h3>${item.division}</h3><strong class="archive-result">${item.headline}</strong>
      <div class="archive-stats">${item.stats.map((stat) => `<span>${stat}</span>`).join("")}</div>
      ${item.scorers ? `<p class="archive-scorers"><b>Topscorere:</b> ${item.scorers.join(" · ")}</p>` : ""}
    </article>`).join("");
    const plan = archive.training;
    $("#training-period-title").textContent = `${plan.start} – ${plan.end}`;
    $("#training-day-count").textContent = `${format(plan.days)} dage`;
    $("#training-summary").innerHTML = plan.positions.map((position) => `<div class="training-position"><strong>${position.name}</strong><div>${position.exercises.map((exercise) => `<span>${exercise.name}<b>${format(exercise.days)}</b></span>`).join("")}</div></div>`).join("");
    $("#vifarank-checkpoints").innerHTML = archive.vifarank.map((point) => `<article><span>${point.date}</span><strong>#${format(point.rank)}</strong><small>${point.change ? `${point.change > 0 ? "↑" : "↓"} ${format(Math.abs(point.change))} siden sidst vist` : "Rang vist i grafen"}</small></article>`).join("");
  }

  const vifarank = window.VIFARANK_DATA;
  if (vifarank?.points?.length) {
    const points = vifarank.points;
    const best = points.reduce((a, b) => a.rank < b.rank ? a : b);
    const worst = points.reduce((a, b) => a.rank > b.rank ? a : b);
    const latest = points[points.length - 1];
    $("#vifarank-best").textContent = `ca. ${format(best.rank)}`;
    $("#vifarank-worst").textContent = `ca. ${format(worst.rank)}`;
    $("#vifarank-latest").textContent = `ca. ${format(latest.rank)}`;
    $("#vifarank-latest-date").textContent = new Date(`${latest.date}T12:00:00`).toLocaleDateString("da-DK", { day: "numeric", month: "long", year: "numeric" });
    const width = 1000;
    const height = 300;
    const left = 45;
    const right = 18;
    const top = 14;
    const bottom = 38;
    const plotWidth = width - left - right;
    const plotHeight = height - top - bottom;
    const x = (index) => left + index / (points.length - 1) * plotWidth;
    const y = (rank) => top + (rank - 50) / 400 * plotHeight;
    const path = points.map((point, index) => `${index ? "L" : "M"}${x(index).toFixed(2)},${y(point.rank).toFixed(2)}`).join(" ");
    const grid = Array.from({ length: 9 }, (_, i) => {
      const rank = 50 + i * 50;
      return `<line x1="${left}" x2="${width - right}" y1="${y(rank)}" y2="${y(rank)}" class="vifarank-grid"/><text x="${left - 9}" y="${y(rank) + 3}" text-anchor="end" class="vifarank-axis">${rank}</text>`;
    }).join("");
    const monthLabels = ["januar", "marts", "maj", "juli", "september", "november"].map((month, i) => {
      const date = new Date(Date.UTC(2026, i * 2, 1));
      const start = Date.parse(`${points[0].date}T00:00:00Z`);
      const end = Date.parse(`${points[points.length - 1].date}T00:00:00Z`);
      const ratio = (date.getTime() - start) / (end - start);
      const position = left + ratio * plotWidth;
      return `<text x="${position}" y="${height - 10}" text-anchor="middle" class="vifarank-axis">${month} 2026</text>`;
    }).join("");
    const markers = points.map((point, index) => `<circle cx="${x(index).toFixed(2)}" cy="${y(point.rank).toFixed(2)}" r="2.2" class="vifarank-point"><title>${point.date} · cirka nr. ${point.rank}</title></circle>`).join("");
    $("#vifarank-chart").innerHTML = `<svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" aria-hidden="true">${grid}<path d="${path}" class="vifarank-line"/>${markers}${monthLabels}</svg>`;
  }

  $("#homegrown-grid").innerHTML = data.homegrown.map((player) => `<article class="homegrown-card">
    ${portrait(player, "portrait")}
    <div><span class="card-rank">NR. ${String(player.rank).padStart(2, "0")} · EGEN AVL</span><h3>${player.name}</h3><p>${player.position}</p><div class="rating-badge"><strong>${player.rating}</strong><small>vurdering</small></div></div>
  </article>`).join("");

  const historyTimestamp = (entry) => {
    const match = entry.date.match(/^(\d{2})\.(\d{2})(?:\.(\d{4}))?(?:\s*·\s*(\d{2}):(\d{2}))?/);
    if (!match) return 0;
    return new Date(Number(match[3] || 2026), Number(match[2]) - 1, Number(match[1]), Number(match[4] || 0), Number(match[5] || 0)).getTime();
  };
  $("#history-grid").innerHTML = [...data.histories].sort((a, b) => historyTimestamp(b) - historyTimestamp(a)).map((entry) => `<article class="history-card">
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

  const financeData = window.FINANCE_DATA || [];
  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" })[char]);
  const money = (value) => `${format(value)} C`;
  const currentFinanceWeek = financeData[financeData.length - 1];
  const completedFinanceWeeks = financeData.filter((week) => week.balance == null);
  const completedResult = completedFinanceWeeks.reduce((sum, week) => sum + week.result, 0);
  const bestFinanceWeek = financeData.reduce((best, week) => week.result > best.result ? week : best, financeData[0]);
  const balanceWeek = financeData.find((week) => week.balance != null);
  const chart = $("#finance-chart");
  const weekSelect = $("#finance-week-select");
  const ledgerSearch = $("#ledger-search");
  const ledgerRows = $("#ledger-rows");
  const ledgerPageSize = 25;
  let activeFinanceWeek = currentFinanceWeek?.week;
  let ledgerPage = 0;

  $("#finance-completed-total").textContent = money(completedResult);
  $("#finance-best-week").textContent = bestFinanceWeek?.week || "—";
  $("#finance-best-result").textContent = bestFinanceWeek ? `${money(bestFinanceWeek.result)} i overskud` : "—";
  $("#finance-balance").textContent = balanceWeek ? money(balanceWeek.balance) : "—";
  weekSelect.innerHTML = [...financeData].reverse().map((week) => `<option value="${week.week}">${week.week}${week.balance == null ? "" : " · foreløbig"}</option>`).join("");

  const incomeLabels = [["sponsorer", "Sponsorer"], ["medier", "Medierettigheder"], ["transfers", "Transfers"], ["billetter", "Billetter"], ["andet", "Andet"]];
  const expenseLabels = [["drift", "Drift"], ["opgraderinger", "Opgraderinger"], ["transfers", "Transfers"], ["lonninger", "Lønninger"], ["andet", "Andet"]];
  const renderFinanceDetail = () => {
    const week = financeData.find((item) => item.week === activeFinanceWeek);
    if (!week) return;
    $("#finance-detail-title").textContent = week.week;
    $("#finance-detail-result").textContent = money(week.result);
    $("#finance-income-list").innerHTML = incomeLabels.map(([key, label]) => `<div class="finance-item"><span>${label}</span><strong>${money(week.income[key])}</strong></div>`).join("") + `<div class="finance-item finance-total"><span>Indtægter i alt</span><strong>${money(week.income.total)}</strong></div>`;
    $("#finance-expense-list").innerHTML = expenseLabels.map(([key, label]) => `<div class="finance-item"><span>${label}</span><strong>${money(week.expenses[key])}</strong></div>`).join("") + `<div class="finance-item finance-total"><span>Udgifter i alt</span><strong>${money(week.expenses.total)}</strong></div>`;
    $("#ledger-week-title").textContent = week.week;
    ledgerPage = 0;
    renderLedger();
  };

  const renderFinanceChart = () => {
    const maxResult = Math.max(...financeData.map((week) => week.result));
    chart.innerHTML = financeData.map((week) => `<button type="button" class="finance-bar-row${week.week === activeFinanceWeek ? " selected" : ""}" data-week="${week.week}" aria-pressed="${week.week === activeFinanceWeek}">
      <span class="finance-bar-week">${week.week.slice(-2)}</span><span class="finance-bar-track"><span class="finance-bar-fill" style="width:${Math.max(3, week.result / maxResult * 100)}%"></span></span><strong>${format(week.result)}</strong>
    </button>`).join("");
    chart.querySelectorAll(".finance-bar-row").forEach((button) => button.addEventListener("click", () => {
      activeFinanceWeek = button.dataset.week;
      weekSelect.value = activeFinanceWeek;
      renderFinanceChart();
      renderFinanceDetail();
    }));
  };

  function renderLedger() {
    const week = financeData.find((item) => item.week === activeFinanceWeek);
    if (!week) return;
    const query = ledgerSearch.value.trim().toLocaleLowerCase("da-DK");
    const filtered = week.transactions.filter((item) => `${item.description} ${item.date}`.toLocaleLowerCase("da-DK").includes(query));
    const pageCount = Math.max(1, Math.ceil(filtered.length / ledgerPageSize));
    ledgerPage = Math.min(ledgerPage, pageCount - 1);
    const start = ledgerPage * ledgerPageSize;
    const page = filtered.slice(start, start + ledgerPageSize);
    $("#ledger-count").textContent = `${filtered.length} posteringer${query ? " fundet" : ""}`;
    $("#ledger-page-label").textContent = filtered.length ? `Viser ${start + 1}–${Math.min(start + ledgerPageSize, filtered.length)} af ${filtered.length}` : "Ingen posteringer";
    $("#ledger-prev").disabled = ledgerPage <= 0;
    $("#ledger-next").disabled = ledgerPage >= pageCount - 1;
    ledgerRows.innerHTML = page.length ? page.map((item) => `<tr><td>${escapeHtml(item.date)}</td><td>${escapeHtml(item.description)}</td><td class="ledger-amount ${item.amount < 0 ? "negative" : "positive"}">${money(item.amount)}</td></tr>`).join("") : `<tr><td colspan="3" class="ledger-empty">Ingen posteringer matcher søgningen.</td></tr>`;
  }

  weekSelect.addEventListener("change", () => {
    activeFinanceWeek = weekSelect.value;
    renderFinanceChart();
    renderFinanceDetail();
  });
  ledgerSearch.addEventListener("input", () => { ledgerPage = 0; renderLedger(); });
  $("#ledger-prev").addEventListener("click", () => { ledgerPage -= 1; renderLedger(); });
  $("#ledger-next").addEventListener("click", () => { ledgerPage += 1; renderLedger(); });
  if (financeData.length) {
    weekSelect.value = activeFinanceWeek;
    renderFinanceChart();
    renderFinanceDetail();
  }
})();
