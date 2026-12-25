const state = {
  balance: 125000,
  selectedAmount: 50,
};

const games = [
  { name: "Fortune 777", provider: "Top Studio", badge: "POPULAR", icon: "7", g1: "#6840a4", g2: "#d66d9b" },
  { name: "Gold Rush", provider: "Nova Games", badge: "NOVO", icon: "◆", g1: "#b86a2d", g2: "#edc75b" },
  { name: "Fire Blaze", provider: "Redline", badge: "HOT", icon: "♨", g1: "#9f2d39", g2: "#ed733f" },
  { name: "Lucky King", provider: "Royal Play", badge: "TOP", icon: "♛", g1: "#245c78", g2: "#71a99b" },
  { name: "Jungle Wild", provider: "Greenleaf", badge: "POPULAR", icon: "♧", g1: "#25633f", g2: "#88a84e" },
  { name: "Neon Dice", provider: "Pulse", badge: "NOVO", icon: "⚄", g1: "#3a347e", g2: "#bb4c92" },
];

const liveGames = [
  { name: "Roleta Brasileira", detail: "Mesa 01 • 18 jogadores", g1: "#1f6c62", g2: "#0d1b2a" },
  { name: "Blackjack VIP", detail: "Mesa 08 • 7 jogadores", g1: "#42386d", g2: "#171729" },
  { name: "Baccarat", detail: "Mesa 03 • 12 jogadores", g1: "#8b3e54", g2: "#2d1722" },
  { name: "Roleta Neon", detail: "Mesa 12 • 24 jogadores", g1: "#3f4d9b", g2: "#12172e" },
];

function formatMoney(cents) {
  return (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function renderGames() {
  document.getElementById("gameGrid").innerHTML = games.map((game, index) => `
    <button class="game-card" data-game="${index}" style="--g1:${game.g1};--g2:${game.g2}">
      <span class="game-badge">${game.badge}</span>
      <div class="game-art">${game.icon}</div>
      <div class="game-info">
        <div><span>${game.name}</span><small>${game.provider}</small></div>
        <span>›</span>
      </div>
    </button>
  `).join("");

  document.querySelectorAll("[data-game]").forEach(card => {
    card.addEventListener("click", () => openGame(Number(card.dataset.game)));
  });
}

function renderLive() {
  document.getElementById("liveGrid").innerHTML = liveGames.map((game, index) => `
    <button class="live-card" data-live="${index}" style="--g1:${game.g1};--g2:${game.g2}">
      <div><strong>${game.name}</strong><small>${game.detail}</small></div>
    </button>
  `).join("");
  document.querySelectorAll("[data-live]").forEach(card => {
    card.addEventListener("click", () => openLive(Number(card.dataset.live)));
  });
}

function updateBalance() {
  document.getElementById("balanceTop").textContent = formatMoney(state.balance);
}

function openModal(html) {
  document.getElementById("modalContent").innerHTML = html;
  document.getElementById("modalBackdrop").classList.add("open");
}

function closeModal() {
  document.getElementById("modalBackdrop").classList.remove("open");
}

function openDeposit() {
  openModal(`
    <h2 id="modalTitle">Adicionar saldo</h2>
    <p class="modal-sub">Ambiente demonstrativo — nenhum pagamento real será processado.</p>
    <div class="amount-grid">
      ${[20,50,100,200,500,1000].map(amount => `
        <button class="amount-btn ${amount === state.selectedAmount ? "selected" : ""}" data-amount="${amount}">R$ ${amount}</button>
      `).join("")}
    </div>
    <input class="modal-input" id="depositAmount" type="number" min="1" value="${state.selectedAmount}" aria-label="Valor" />
    <button class="btn modal-action" id="confirmDeposit">Adicionar créditos demo</button>
    <div class="demo-warning">PIX e saques reais exigem licença, KYC e integração com prestador autorizado.</div>
  `);
  document.querySelectorAll("[data-amount]").forEach(button => {
    button.addEventListener("click", () => {
      document.querySelectorAll("[data-amount]").forEach(item => item.classList.remove("selected"));
      button.classList.add("selected");
      state.selectedAmount = Number(button.dataset.amount);
      document.getElementById("depositAmount").value = state.selectedAmount;
    });
  });
  document.getElementById("confirmDeposit").addEventListener("click", () => {
    const amount = Number(document.getElementById("depositAmount").value);
    if (!amount || amount < 1) return showToast("Informe um valor válido");
    state.balance += Math.round(amount * 100);
    updateBalance();
    closeModal();
    showToast(`${formatMoney(Math.round(amount * 100))} adicionados em modo demo`);
  });
}

function openWithdraw() {
  openModal(`
    <h2 id="modalTitle">Solicitar saque</h2>
    <p class="modal-sub">Este protótipo não envia pagamentos reais.</p>
    <input class="modal-input" type="text" placeholder="Chave PIX" aria-label="Chave PIX" />
    <input class="modal-input" id="withdrawAmount" type="number" min="1" value="50" aria-label="Valor do saque" />
    <button class="btn modal-action" id="confirmWithdraw">Simular solicitação</button>
    <div class="demo-warning">Saques serão habilitados somente após validação regulatória e de identidade.</div>
  `);
  document.getElementById("confirmWithdraw").addEventListener("click", () => closeModal());
}

function openGame(index) {
  const game = games[index];
  openModal(`
    <h2 id="modalTitle">${game.name}</h2>
    <p class="modal-sub">${game.provider} • modo demonstração</p>
    <div style="--g1:${game.g1};--g2:${game.g2};height:220px;border-radius:14px;background:linear-gradient(135deg,var(--g1),var(--g2));display:grid;place-items:center;font-size:90px;font-weight:900;">${game.icon}</div>
    <button class="btn modal-action" id="playGame" style="margin-top:14px">Giragem aleatória</button>
  `);
  document.getElementById("playGame").addEventListener("click", () => {
    const roll = Math.floor(Math.random() * 100);
    const won = roll >= 72;
    const prize = won ? 250 : 0;
    if (won) state.balance += prize;
    else if (state.balance >= 100) state.balance -= 100;
    updateBalance();
    showToast(won ? "Resultado: você ganhou R$ 2,50 em créditos demo" : "Resultado: tente novamente");
  });
}

function openLive(index) {
  const game = liveGames[index];
  openModal(`
    <h2 id="modalTitle">${game.name}</h2>
    <p class="modal-sub">${game.detail}</p>
    <div style="height:210px;border-radius:14px;background:linear-gradient(135deg,${game.g1},${game.g2});display:grid;place-items:center;text-align:center;padding:20px;">
      <div><strong style="font-size:28px">Mesa simulada</strong><br/><small style="color:#c7cce0">Sem apostas com dinheiro real</small></div>
    </div>
  `);
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2600);
}

document.getElementById("depositBtn").addEventListener("click", openDeposit);
document.getElementById("walletBtn").addEventListener("click", openWithdraw);
document.getElementById("heroPlay").addEventListener("click", () => openGame(0));
document.getElementById("modalClose").addEventListener("click", closeModal);
document.getElementById("modalBackdrop").addEventListener("click", event => {
  if (event.target === event.currentTarget) closeModal();
});
document.getElementById("menuBtn").addEventListener("click", () => {
  document.getElementById("sidebar").classList.toggle("open");
});
document.querySelectorAll(".nav-item").forEach(item => {
  item.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach(nav => nav.classList.remove("active"));
    item.classList.add("active");
    document.getElementById("sidebar").classList.remove("open");
    showToast(`${item.dataset.section} selecionado`);
  });
});
document.querySelectorAll("[data-toast]").forEach(button => {
  button.addEventListener("click", () => showToast(button.dataset.toast));
});
document.getElementById("profileBtn").addEventListener("click", () => {
  openModal(`
    <h2 id="modalTitle">Minha conta</h2>
    <p class="modal-sub">Perfil demonstrativo</p>
    <input class="modal-input" value="Jogador Demo" aria-label="Nome" />
    <input class="modal-input" value="demo@top777.local" aria-label="E-mail" />
    <button class="btn modal-action" id="saveProfile">Salvar alterações</button>
  `);
  document.getElementById("saveProfile").addEventListener("click", () => {
    closeModal();
    showToast("Perfil atualizado");
  });
});

document.getElementById("prevGames").addEventListener("click", () => showToast("Início da coleção"));
document.getElementById("nextGames").addEventListener("click", () => showToast("Mais jogos em breve"));

setInterval(() => {
  const value = document.getElementById("jackpotValue");
  const current = Number(value.textContent.replace(/\D/g, ""));
  value.textContent = (current + 137).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}, 3000);

renderGames();
renderLive();
updateBalance();
