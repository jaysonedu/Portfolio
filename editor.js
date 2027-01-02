const ALLOWED_HREF = /^(https?:\/\/|mailto:|assets\/|\/|#)/i;

const escapeText = (value) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

const readHref = (attrs) => {
  const match = attrs.match(/\shref\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/i);
  return match ? match[2] || match[3] || match[4] || "" : "";
};

const decodeEntities = (value) =>
  value
    .replace(/&nbsp;/gi, " ")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&amp;/gi, "&");

const sanitizeHtml = (input) => {
  const source = decodeEntities(String(input ?? ""))
    .replace(/<div><br\s*\/?><\/div>/gi, "<br>")
    .replace(/<\/(div|p)>/gi, "<br>")
    .replace(/<(div|p)[^>]*>/gi, "");
  let output = "";
  let index = 0;
  let openAnchor = false;

  while (index < source.length) {
    const start = source.indexOf("<", index);
    if (start === -1) {
      output += escapeText(source.slice(index));
      break;
    }

    output += escapeText(source.slice(index, start));
    const end = source.indexOf(">", start + 1);
    if (end === -1) {
      output += escapeText(source.slice(start));
      break;
    }

    const raw = source.slice(start, end + 1);
    const tag = raw.match(/^<\/?([a-z0-9]+)/i);
    const name = tag ? tag[1].toLowerCase() : "";

    if (name === "br") {
      output += "<br>";
    } else if (name === "a") {
      if (raw.startsWith("</")) {
        if (openAnchor) {
          output += "</a>";
          openAnchor = false;
        }
      } else {
        const href = readHref(raw.slice(2, -1)).trim();
        if (ALLOWED_HREF.test(href)) {
          output += `<a href="${escapeText(href).replace(/"/g, "&quot;")}">`;
          openAnchor = true;
        }
      }
    }

    index = end + 1;
  }

  return output;
};

const fields = () => [...document.querySelectorAll("[data-edit]")];

const applyContent = (content) => {
  fields().forEach((element) => {
    const value = content?.[element.dataset.edit];
    if (typeof value === "string") {
      element.innerHTML = sanitizeHtml(value);
    }
  });
};

const collectContent = () => {
  const content = {};
  fields().forEach((element) => {
    content[element.dataset.edit] = sanitizeHtml(element.innerHTML);
  });
  return content;
};

const request = async (url, options = {}) => {
  const response = await fetch(url, {
    credentials: "same-origin",
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  const data = await response.json().catch(() => ({}));
  return { response, data };
};

const setEditing = (on) => {
  document.body.classList.toggle("is-editing", on);
  fields().forEach((element) => {
    element.contentEditable = on ? "true" : "false";
    element.spellcheck = on;
  });
};

const start = async () => {
  let session;
  try {
    session = await request("/api/session");
  } catch {
    return;
  }

  if (!session.response.ok || !session.data.available) return;

  try {
    const stored = await request("/api/content");
    if (stored.response.ok) applyContent(stored.data);
  } catch {
    // Keep the HTML defaults if saved text cannot be loaded.
  }

  const bar = document.createElement("div");
  bar.className = "admin-bar";
  bar.innerHTML = `
    <button type="button" class="admin-open">Admin</button>
    <form class="admin-login" hidden>
      <label>
        Password
        <input type="password" name="password" autocomplete="current-password" required>
      </label>
      <button type="submit">Sign in</button>
      <button type="button" class="admin-cancel">Cancel</button>
      <p class="admin-error" hidden></p>
    </form>
    <div class="admin-tools" hidden>
      <button type="button" class="admin-edit">Edit text</button>
      <button type="button" class="admin-save" hidden>Save</button>
      <button type="button" class="admin-logout">Sign out</button>
      <p class="admin-status" hidden></p>
    </div>
  `;
  document.body.append(bar);

  const openButton = bar.querySelector(".admin-open");
  const loginForm = bar.querySelector(".admin-login");
  const tools = bar.querySelector(".admin-tools");
  const editButton = bar.querySelector(".admin-edit");
  const saveButton = bar.querySelector(".admin-save");
  const status = bar.querySelector(".admin-status");
  const error = bar.querySelector(".admin-error");

  const showAdmin = (admin) => {
    openButton.hidden = admin;
    loginForm.hidden = true;
    tools.hidden = !admin;
    if (!admin) {
      setEditing(false);
      editButton.hidden = false;
      saveButton.hidden = true;
    }
  };

  const showStatus = (message) => {
    status.hidden = !message;
    status.textContent = message || "";
  };

  showAdmin(Boolean(session.data.admin));

  openButton.addEventListener("click", () => {
    loginForm.hidden = false;
    openButton.hidden = true;
    loginForm.querySelector("input").focus();
  });

  bar.querySelector(".admin-cancel").addEventListener("click", () => {
    loginForm.hidden = true;
    openButton.hidden = false;
    error.hidden = true;
  });

  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    error.hidden = true;
    const password = new FormData(loginForm).get("password");
    const result = await request("/api/login", {
      method: "POST",
      body: JSON.stringify({ password }),
    });
    if (!result.response.ok) {
      error.hidden = false;
      error.textContent = result.data.error || "Could not sign in.";
      return;
    }
    loginForm.reset();
    showAdmin(true);
  });

  editButton.addEventListener("click", () => {
    setEditing(true);
    editButton.hidden = true;
    saveButton.hidden = false;
    showStatus("Click any text to change it.");
  });

  saveButton.addEventListener("click", async () => {
    saveButton.disabled = true;
    const result = await request("/api/content", {
      method: "PUT",
      body: JSON.stringify(collectContent()),
    });
    saveButton.disabled = false;
    if (!result.response.ok) {
      showStatus(result.data.error || "Could not save.");
      return;
    }
    applyContent(result.data.content);
    setEditing(false);
    editButton.hidden = false;
    saveButton.hidden = true;
    showStatus("Saved. Everyone will see this text.");
  });

  bar.querySelector(".admin-logout").addEventListener("click", async () => {
    await request("/api/logout", { method: "POST", body: "{}" });
    showAdmin(false);
    showStatus("");
  });

  document.addEventListener("click", (event) => {
    if (!document.body.classList.contains("is-editing")) return;
    const link = event.target.closest("[data-edit] a");
    if (link) event.preventDefault();
  });
};

start();
