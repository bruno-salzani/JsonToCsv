import { describe, it, expect, beforeEach, vi } from "vitest";

const baseHtml = `
<textarea id="jsonInput"></textarea>
<textarea id="csvOutput"></textarea>
<button id="jsonToCsvBtn"></button>
<button id="copyCsvBtn"></button>
<button id="downloadCsvBtn"></button>
<button id="clearJsonBtn"></button>
<p id="jsonStatus"></p>
<input id="jsonFileInput" />
<input id="autoJsonConvert" type="checkbox" />

<textarea id="csvInput"></textarea>
<textarea id="jsonOutput"></textarea>
<button id="csvToJsonBtn"></button>
<button id="copyJsonBtn"></button>
<button id="downloadJsonBtn"></button>
<button id="clearCsvBtn"></button>
<p id="csvStatus"></p>
<input id="csvFileInput" />
<select id="delimiterSelect"><option value="auto">auto</option><option value=",">,</option></select>
<input id="autoCsvConvert" type="checkbox" />
`;

describe("ui integration", () => {
  beforeEach(async () => {
    vi.resetModules();
    document.body.innerHTML = baseHtml;
    await import("../../script.js");
  });

  it("converts json to csv on click", () => {
    const jsonInput = document.getElementById("jsonInput");
    const csvOutput = document.getElementById("csvOutput");
    const btn = document.getElementById("jsonToCsvBtn");

    jsonInput.value = '[{"nome":"Ana","idade":30}]';
    btn.click();

    expect(csvOutput.value).toContain("nome,idade");
    expect(csvOutput.value).toContain("Ana,30");
  });

  it("shows error when json is invalid", () => {
    const jsonInput = document.getElementById("jsonInput");
    const btn = document.getElementById("jsonToCsvBtn");
    const status = document.getElementById("jsonStatus");

    jsonInput.value = '{"nome": "Ana"';
    btn.click();

    expect(status.textContent).toContain("Erro:");
  });

  it("converts csv to json with auto delimiter", () => {
    const csvInput = document.getElementById("csvInput");
    const btn = document.getElementById("csvToJsonBtn");
    const jsonOutput = document.getElementById("jsonOutput");

    csvInput.value = "nome;idade\nAna;28";
    btn.click();

    expect(jsonOutput.value).toContain('"nome": "Ana"');
    expect(jsonOutput.value).toContain('"idade": 28');
  });
});
