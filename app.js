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
