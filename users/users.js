"use strict";
const ui = window.TopVPNPartners;
const byId = id => document.getElementById(id);
const login = byId("login"), work = byId("work"), list = byId("list");
const key = "topvpn_support_admin";
const escapeText = ui.escape;
let users = [], limit = 5, busy = false;

function lock() {
  sessionStorage.removeItem(key);
  users = [];
  list.replaceChildren();
  work.hidden = byId("nav").hidden = true;
  login.hidden = false;
  login.reset();
  byId("create").reset();
  byId("keyBox").close();
}

async function request(path = "", method = "GET", body) {
  return ui.request("/admin/users" + path, sessionStorage.getItem(key), {
    method, body: JSON.stringify(body), cache: "no-store"
  });
}

async function run(operation) {
  if (busy) return;
  busy = true;
  ui.notice(byId("notice"), "");
  try {
    await operation();
  } catch (error) {
    if (error.status === 401) lock();
    ui.notice(byId("notice"), error.status === 401 ? "Проверьте ключ администратора" : error.message, true);
  } finally {
    busy = false;
  }
}

function localDate(seconds) {
  if (!seconds) return "";
  const date = new Date(seconds * 1000);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

function fields(form) {
  const data = Object.fromEntries(new FormData(form));
  data.subscriptionExpiresAt = data.expiry ? Math.floor(new Date(data.expiry).getTime() / 1000) : 0;
  delete data.expiry;
  if (!data.password) delete data.password;
  return data;
}

function status(user) {
  if (user.status === "suspended") return "suspended";
  return user.subscription_expires_at > Date.now() / 1000 ? "active" : "expired";
}

function render(openId) {
  const query = byId("search").value.trim().toLowerCase();
  const filter = byId("filter").value;
  const shown = users.filter(user => (!filter || filter === status(user)) &&
    [user.username, user.email, user.telegram_id, user.promo_code, user.partner_code,
      ...user.devices.map(device => device.display_name)].some(value => String(value || "").toLowerCase().includes(query)));
  byId("count").textContent = "Показано " + shown.length + " из " + users.length;
  list.replaceChildren();
  for (const user of shown) {
    const card = document.createElement("details");
    card.className = "card entry";
    card.open = user.id === openId;
    const state = {active:"Активна", expired:"Без подписки", suspended:"Приостановлен"}[status(user)];
    const until = user.subscription_expires_at ? new Date(user.subscription_expires_at * 1000).toLocaleString("ru-RU") : "";
    const devices = user.devices.map(device => `
      <div class="row">
        <strong>${escapeText(device.display_name)}</strong>
        <div><button class="secondary" data-export="${escapeText(device.id)}">Ключ и файл</button>
        <button class="danger" data-remove="${escapeText(device.id)}">Удалить</button></div>
      </div>`).join("");
    card.innerHTML = `
      <summary>${escapeText(user.username)} <span>${state} ${escapeText(until)}</span>
        <span>${user.devices.length} из ${limit}</span></summary>
      <p class="muted">Создан ${new Date(user.created_at * 1000).toLocaleDateString("ru-RU")}
        · ${escapeText(user.email || "Без почты")} ${user.email_verified_at ? "✓" : ""}
        · Оплат: ${user.payment_count}
        · Промокод: ${escapeText(user.promo_code || "—")}
        ${user.partner_code ? " · Партнёр: " + escapeText(user.partner_code) : ""}</p>
      <form class="edit" autocomplete="off">
        <div class="grid">
          <label>Логин<input name="username" required maxlength="24" value="${escapeText(user.username)}"></label>
          <label>${user.has_password ? "Новый пароль" : "Задать пароль"}<input name="password" type="password" autocomplete="new-password" minlength="8" maxlength="128"></label>
          <label>Telegram ID<input name="telegramId" inputmode="numeric" pattern="[0-9]{1,19}" value="${escapeText(user.telegram_id)}"></label>
          <label>Подписка до<input type="datetime-local" name="expiry" value="${localDate(user.subscription_expires_at)}"></label>
          <label>Доступ<select name="status"><option value="active">Разрешён</option><option value="suspended">Приостановлен</option></select></label>
        </div>
        <button>Сохранить</button>
        <button type="button" class="danger" data-delete>Удалить аккаунт</button>
      </form>
      <h3>Подключения</h3>
      ${devices}
      ${status(user) === "active" && user.devices.length < limit ? '<form class="row add"><input name="name" required maxlength="40" placeholder="Название подключения"><button>Добавить</button></form>' : ""}`;
    const edit = card.querySelector(".edit");
    edit.elements.status.value = user.status;
    const path = "/" + encodeURIComponent(user.id);
    edit.onsubmit = event => {
      event.preventDefault();
      const body = fields(edit);
      if (edit.elements.expiry.value === localDate(user.subscription_expires_at)) delete body.subscriptionExpiresAt;
      if (body.telegramId === String(user.telegram_id || "")) delete body.telegramId;
      run(async () => {
        await request(path, "PATCH", body);
        await load(user.id);
        ui.notice(byId("notice"), "Изменения сохранены");
      });
    };
    const add = card.querySelector(".add");
    if (add) add.onsubmit = event => {
      event.preventDefault();
      run(async () => {
        await request(path + "/devices", "POST", {name:add.elements.name.value});
        await load(user.id);
      });
    };
    card.querySelector("[data-delete]").onclick = () => {
      if (confirm("Удалить " + user.username + " и все его подключения?")) run(async () => {
        await request(path, "DELETE");
        await load();
        ui.notice(byId("notice"), "Аккаунт удалён");
      });
    };
    card.querySelectorAll("[data-remove]").forEach(button => {
      button.onclick = () => {
        if (confirm("Удалить подключение? Ключ перестанет работать.")) run(async () => {
          await request(path + "/devices/" + encodeURIComponent(button.dataset.remove), "DELETE");
          await load(user.id);
        });
      };
    });
    card.querySelectorAll("[data-export]").forEach(button => {
      button.onclick = () => run(async () => {
        const {device} = await request(path + "/devices/" + encodeURIComponent(button.dataset.export));
        byId("deviceName").textContent = device.name;
        byId("vpnKey").value = device.vpnLink;
        const link = byId("download");
        link.href = URL.createObjectURL(new Blob([device.config], {type:"text/plain"}));
        link.download = device.name.replace(/[\\/]/g,"_") + ".conf";
        byId("keyBox").showModal();
      });
    });
    list.append(card);
  }
}

async function load(openId) {
  const data = await request();
  users = data.users;
  limit = data.deviceLimit;
  login.hidden = true;
  login.reset();
  work.hidden = byId("nav").hidden = false;
  render(openId);
}

login.onsubmit = event => {
  event.preventDefault();
  sessionStorage.setItem(key, login.elements.token.value.trim());
  run(() => load());
};
byId("create").onsubmit = event => {
  event.preventDefault();
  const form = event.currentTarget;
  const body = fields(form);
  const name = body.device.trim();
  delete body.device;
  if (name && body.subscriptionExpiresAt <= Date.now() / 1000) {
    ui.notice(byId("notice"), "Для подключения укажите будущую дату окончания подписки", true);
    return;
  }
  run(async () => {
    const {user} = await request("", "POST", body);
    form.reset();
    byId("newUser").open = false;
    byId("filter").value = byId("search").value = "";
    try {
      if (name) await request("/" + user.id + "/devices", "POST", {name});
    } catch (error) {
      await load(user.id);
      throw new Error("Аккаунт создан. Подключение не добавлено. " + error.message);
    }
    await load(user.id);
    ui.notice(byId("notice"), "Аккаунт создан");
  });
};
byId("exit").onclick = () => { lock(); ui.notice(byId("notice"), ""); };
byId("search").oninput = byId("filter").onchange = () => render();
byId("reload").onclick = () => run(() => load());
byId("close").onclick = () => byId("keyBox").close();
byId("keyBox").onclose = () => {
  byId("vpnKey").value = "";
  URL.revokeObjectURL(byId("download").href);
  byId("download").removeAttribute("href");
};
if (sessionStorage.getItem(key)) run(() => load());
