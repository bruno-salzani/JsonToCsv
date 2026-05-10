const jsonInput = document.getElementById("jsonInput");
const csvOutput = document.getElementById("csvOutput");
const jsonToCsvBtn = document.getElementById("jsonToCsvBtn");
const copyCsvBtn = document.getElementById("copyCsvBtn");
const downloadCsvBtn = document.getElementById("downloadCsvBtn");
const clearJsonBtn = document.getElementById("clearJsonBtn");
const jsonStatus = document.getElementById("jsonStatus");
const jsonFileInput = document.getElementById("jsonFileInput");
const autoJsonConvert = document.getElementById("autoJsonConvert");

const csvInput = document.getElementById("csvInput");
const jsonOutput = document.getElementById("jsonOutput");
const csvToJsonBtn = document.getElementById("csvToJsonBtn");
const copyJsonBtn = document.getElementById("copyJsonBtn");
const downloadJsonBtn = document.getElementById("downloadJsonBtn");
const clearCsvBtn = document.getElementById("clearCsvBtn");
const csvStatus = document.getElementById("csvStatus");
const csvFileInput = document.getElementById("csvFileInput");
const delimiterSelect = document.getElementById("delimiterSelect");
const autoCsvConvert = document.getElementById("autoCsvConvert");

const MAX_INPUT_CHARS = 1_500_000;
const MAX_FILE_BYTES = 5 * 1024 * 1024;

let lastCsv = "";
let lastJson = "";

const setStatus = (el, message, type = "success") => {
  el.textContent = message;
  el.classList.remove("status--success", "status--error");
  el.classList.add(type === "error" ? "status--error" : "status--success");
};

const clearStatus = (el) => {
  el.textContent = "";
  el.classList.remove("status--success", "status--error");
};

const sanitizeValue = (value) => {
  if (value === null || value === undefined) return "";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
};

const neutralizeCsvFormula = (value) => {
  if (/^[=+\-@]/.test(value)) return `'${value}`;
  return value;
};

const escapeCsvCell = (value, delimiter = ",") => {
  const normalized = neutralizeCsvFormula(sanitizeValue(value));
  if (new RegExp(`["\n${delimiter === "\t" ? "\\t" : delimiter}]`).test(normalized)) {
    return `"${normalized.replace(/"/g, '""')}"`;
  }
  return normalized;
};

const detectDelimiter = (csvText) => {
  const firstLine = csvText.split(/\r?\n/).find((line) => line.trim()) || "";
  const commaCount = (firstLine.match(/,/g) || []).length;
  const semicolonCount = (firstLine.match(/;/g) || []).length;
  const tabCount = (firstLine.match(/\t/g) || []).length;

  if (semicolonCount > commaCount && semicolonCount >= tabCount) return ";";
  if (tabCount > commaCount && tabCount > semicolonCount) return "\t";
  return ",";
};

const ensureInputSize = (raw) => {
  if (raw.length > MAX_INPUT_CHARS) {
    throw new Error("Entrada muito grande para processamento no navegador.");
  }
};

const parseJsonToCsv = (delimiter = ",") => {
  const raw = jsonInput.value.trim();
  if (!raw) throw new Error("Cole um JSON para converter.");
  ensureInputSize(raw);

  const parsed = JSON.parse(raw);
  if (!Array.isArray(parsed)) throw new Error("O JSON precisa ser um array de objetos.");
  if (!parsed.length) throw new Error("O array JSON está vazio.");

  const nonObject = parsed.find(
    (item) => typeof item !== "object" || item === null || Array.isArray(item)
  );
  if (nonObject) throw new Error("Todos os itens do array devem ser objetos JSON válidos.");

  const columns = [...new Set(parsed.flatMap((row) => Object.keys(row)))];
  const header = columns.map((col) => escapeCsvCell(col, delimiter)).join(delimiter);
  const rows = parsed.map((row) =>
    columns.map((col) => escapeCsvCell(row[col], delimiter)).join(delimiter)
  );
  return [header, ...rows].join("\n");
};

const parseCsvLine = (line, delimiter) => {
  const cells = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (char === delimiter && !inQuotes) {
      cells.push(current);
      current = "";
      continue;
    }

    current += char;
  }

  if (inQuotes) throw new Error("CSV inválido: aspas não balanceadas.");
  cells.push(current);
  return cells.map((c) => c.trim());
};

const splitCsvRows = (csvText) => {
  const rows = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i += 1) {
    const char = csvText[i];

    if (char === '"') {
      if (inQuotes && csvText[i + 1] === '"') {
        current += '""';
        i += 1;
      } else {
        inQuotes = !inQuotes;
        current += char;
      }
      continue;
    }

    if ((char === "\n" || char === "\r") && !inQuotes) {
      if (current.trim()) rows.push(current.trim());
      current = "";
      if (char === "\r" && csvText[i + 1] === "\n") i += 1;
      continue;
    }

    current += char;
  }

  if (inQuotes) throw new Error("CSV inválido: aspas não balanceadas.");
  if (current.trim()) rows.push(current.trim());
  return rows;
};

const smartCast = (value) => {
  if (value === "") return "";
  if (value === "true") return true;
  if (value === "false") return false;
  if (value === "null") return null;
  const number = Number(value);
  if (!Number.isNaN(number) && value.trim() !== "") return number;
  return value;
};

const parseCsvToJson = () => {
  const raw = csvInput.value.trim();
  if (!raw) throw new Error("Cole um CSV para converter.");
  ensureInputSize(raw);

  const delimiter = delimiterSelect.value === "auto" ? detectDelimiter(raw) : delimiterSelect.value;
  const rows = splitCsvRows(raw);
  if (rows.length < 2)
    throw new Error("CSV inválido: é necessário cabeçalho e pelo menos uma linha de dados.");

  const headers = parseCsvLine(rows[0], delimiter);
  if (headers.some((h) => !h)) throw new Error("CSV inválido: cabeçalho com coluna vazia.");

  const result = rows.slice(1).map((row, index) => {
    const values = parseCsvLine(row, delimiter);
    if (values.length !== headers.length) {
      throw new Error(`Linha ${index + 2} com quantidade de colunas diferente do cabeçalho.`);
    }

    return headers.reduce((acc, header, i) => {
      acc[header] = smartCast(values[i]);
      return acc;
    }, {});
  });

  return { result, delimiter };
};

const downloadFile = (content, filename, mimeType) => {
  const blob = new Blob([content], { type: `${mimeType};charset=utf-8;` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

const readFileAsText = async (file) => {
  if (!file) return "";
  if (file.size > MAX_FILE_BYTES) {
    throw new Error("Arquivo muito grande. Limite: 5MB.");
  }
  return file.text();
};

const copyToClipboard = async (text, statusEl, successMessage) => {
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    setStatus(statusEl, successMessage, "success");
  } catch {
    setStatus(statusEl, "Erro ao copiar para área de transferência.", "error");
  }
};

const debounce = (fn, delay = 350) => {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
};

const convertJsonToCsv = () => {
  try {
    const csv = parseJsonToCsv(",");
    csvOutput.value = csv;
    lastCsv = csv;
    copyCsvBtn.disabled = false;
    downloadCsvBtn.disabled = false;
    setStatus(jsonStatus, "Conversão concluída com sucesso.", "success");
  } catch (error) {
    setStatus(jsonStatus, `Erro: ${error.message}`, "error");
    copyCsvBtn.disabled = true;
    downloadCsvBtn.disabled = true;
  }
};

const convertCsvToJson = () => {
  try {
    const { result, delimiter } = parseCsvToJson();
    const formatted = JSON.stringify(result, null, 2);
    jsonOutput.value = formatted;
    lastJson = formatted;
    copyJsonBtn.disabled = false;
    downloadJsonBtn.disabled = false;
    const delimiterName = delimiter === "\t" ? "tab" : delimiter;
    setStatus(
      csvStatus,
      `Conversão concluída com sucesso (delimitador: ${delimiterName}).`,
      "success"
    );
  } catch (error) {
    setStatus(csvStatus, `Erro: ${error.message}`, "error");
    copyJsonBtn.disabled = true;
    downloadJsonBtn.disabled = true;
  }
};

const debouncedJsonConvert = debounce(() => {
  if (autoJsonConvert.checked && jsonInput.value.trim()) convertJsonToCsv();
});
const debouncedCsvConvert = debounce(() => {
  if (autoCsvConvert.checked && csvInput.value.trim()) convertCsvToJson();
});

const canBindUi = Boolean(
  jsonToCsvBtn && csvToJsonBtn && jsonFileInput && csvFileInput && jsonInput && csvInput
);

if (canBindUi) {
  jsonToCsvBtn.addEventListener("click", convertJsonToCsv);
  csvToJsonBtn.addEventListener("click", convertCsvToJson);

  jsonFileInput.addEventListener("change", async (event) => {
    try {
      const text = await readFileAsText(event.target.files[0]);
      jsonInput.value = text;
      setStatus(jsonStatus, "Arquivo JSON carregado com sucesso.", "success");
      if (autoJsonConvert.checked) convertJsonToCsv();
    } catch (error) {
      setStatus(jsonStatus, error.message || "Erro ao ler arquivo JSON.", "error");
    }
  });

  csvFileInput.addEventListener("change", async (event) => {
    try {
      const text = await readFileAsText(event.target.files[0]);
      csvInput.value = text;
      setStatus(csvStatus, "Arquivo CSV carregado com sucesso.", "success");
      if (autoCsvConvert.checked) convertCsvToJson();
    } catch (error) {
      setStatus(csvStatus, error.message || "Erro ao ler arquivo CSV.", "error");
    }
  });

  autoJsonConvert.addEventListener("change", () => {
    if (autoJsonConvert.checked && jsonInput.value.trim()) convertJsonToCsv();
  });
  autoCsvConvert.addEventListener("change", () => {
    if (autoCsvConvert.checked && csvInput.value.trim()) convertCsvToJson();
  });

  delimiterSelect.addEventListener("change", () => {
    if (csvInput.value.trim()) convertCsvToJson();
  });

  jsonInput.addEventListener("input", debouncedJsonConvert);
  csvInput.addEventListener("input", debouncedCsvConvert);

  copyCsvBtn.addEventListener("click", async () => {
    await copyToClipboard(lastCsv, jsonStatus, "CSV copiado para a área de transferência.");
  });
  copyJsonBtn.addEventListener("click", async () => {
    await copyToClipboard(lastJson, csvStatus, "JSON copiado para a área de transferência.");
  });

  downloadCsvBtn.addEventListener("click", () => {
    if (lastCsv) downloadFile(lastCsv, "dados-convertidos.csv", "text/csv");
  });
  downloadJsonBtn.addEventListener("click", () => {
    if (lastJson) downloadFile(lastJson, "dados-convertidos.json", "application/json");
  });

  clearJsonBtn.addEventListener("click", () => {
    jsonInput.value = "";
    csvOutput.value = "";
    lastCsv = "";
    copyCsvBtn.disabled = true;
    downloadCsvBtn.disabled = true;
    clearStatus(jsonStatus);
  });
  clearCsvBtn.addEventListener("click", () => {
    csvInput.value = "";
    jsonOutput.value = "";
    lastJson = "";
    copyJsonBtn.disabled = true;
    downloadJsonBtn.disabled = true;
    clearStatus(csvStatus);
  });

  window.addEventListener("load", () => {
    document.querySelectorAll(".adsbygoogle").forEach(() => {
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch {
        // noop
      }
    });
  });
}

export {
  escapeCsvCell,
  neutralizeCsvFormula,
  detectDelimiter,
  parseCsvLine,
  splitCsvRows,
  smartCast,
};
