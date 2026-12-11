/* CSV + print helpers. Values are escaped so a cell can never break out of
   the quoted field (formula injection is neutralised with a leading quote). */
function cell(v) {
  const s = v === null || v === undefined ? "" : String(v);
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function downloadCsv(filename, rows) {
  const csv = rows.map((r) => r.map(cell).join(",")).join("\r\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function printSection(el, title = "ETAX report") {
  const win = window.open("", "_blank", "width=900,height=700");
  if (!win) return;
  win.document.write(`<!doctype html><html><head><title>${title}</title>
    <style>
      body{font-family:system-ui,Segoe UI,Arial,sans-serif;color:#10233d;padding:28px}
      h1{font-size:20px;margin:0 0 4px} p.sub{color:#6b7a90;font-size:12px;margin:0 0 18px}
      table{border-collapse:collapse;width:100%;font-size:12px}
      th{background:#f4f6fa;text-align:left;text-transform:uppercase;font-size:10px;letter-spacing:.08em;color:#6b7a90}
      th,td{border-bottom:1px solid #e4eaf2;padding:7px 9px}
      .brand{color:#f26522;font-weight:800}
    </style></head><body>
    <h1><span class="brand">ETAX</span> — ${title}</h1>
    <p class="sub">Generated ${new Date().toLocaleString()}</p>
    ${el}
    </body></html>`);
  win.document.close();
  win.focus();
  setTimeout(() => win.print(), 350);
}
