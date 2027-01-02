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

export const sanitizeHtml = (input) => {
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

export const sanitizeContent = (payload, allowedIds) => {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return null;
  }

  const clean = {};
  for (const id of allowedIds) {
    if (!(id in payload)) continue;
    if (typeof payload[id] !== "string") return null;
    if (payload[id].length > 4000) return null;
    clean[id] = sanitizeHtml(payload[id]);
  }
  return clean;
};
