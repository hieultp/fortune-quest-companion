// Lightweight QR code SVG renderer via jsDelivr ESM with graceful offline fallback.
const QR_CDN_URL = "https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/+esm";
let qrFactoryPromise = null;

async function getQRFactory() {
  if (!qrFactoryPromise) {
    qrFactoryPromise = import(QR_CDN_URL)
      .then((m) => m.default || m)
      .catch(() => null);
  }
  return qrFactoryPromise;
}

export async function renderQrInto(container, text) {
  container.textContent = "Generating QR…";
  const qrcode = await getQRFactory();
  if (!qrcode) {
    container.textContent = "Offline — share the 4-letter room code below.";
    container.style.fontSize = "12.5px";
    container.style.textAlign = "center";
    container.style.color = "#6c6157";
    return;
  }
  const qr = qrcode(0, "M");
  qr.addData(text);
  qr.make();
  // Create clean SVG via DOM (no untrusted innerHTML)
  const count = qr.getModuleCount();
  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("viewBox", `0 0 ${count + 2} ${count + 2}`);
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", `QR code for ${text}`);

  const bg = document.createElementNS(svgNS, "rect");
  bg.setAttribute("width", String(count + 2));
  bg.setAttribute("height", String(count + 2));
  bg.setAttribute("fill", "#ffffff");
  svg.appendChild(bg);

  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) {
      if (qr.isDark(r, c)) {
        const cell = document.createElementNS(svgNS, "rect");
        cell.setAttribute("x", String(c + 1));
        cell.setAttribute("y", String(r + 1));
        cell.setAttribute("width", "1.02");
        cell.setAttribute("height", "1.02");
        cell.setAttribute("fill", "#231f1c");
        svg.appendChild(cell);
      }
    }
  }
  container.replaceChildren(svg);
}
