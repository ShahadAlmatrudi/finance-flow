// Turns a bank statement saved as CSV into transactions.
export const TEMPLATE = `date,description,category,amount
2026-12-01,Salary,Income,6500
2026-12-03,Groceries,Food & Dining,-215.50
`;

const COLUMNS = {
  date: ["date", "transaction date", "posting date", "value date", "التاريخ", "تاريخ", "تاريخ العملية"],
  description: ["description", "details", "narration", "merchant", "title", "memo", "الوصف", "التفاصيل", "البيان", "تفاصيل العملية"],
  category: ["category", "التصنيف", "الفئة"],
  amount: ["amount", "transaction amount", "المبلغ", "مبلغ العملية"],
  debit: ["debit", "withdrawal", "withdrawals", "money out", "مدين", "سحب"],
  credit: ["credit", "deposit", "deposits", "money in", "دائن", "إيداع", "ايداع"],
  type: ["type", "transaction type", "النوع"],
};

const INCOME_WORDS = ["income", "credit", "deposit", "cr", "دائن", "إيداع", "ايداع", "دخل"];

const toLatinDigits = (text) =>
  text
    .replace(/[٠-٩]/g, (digit) => "٠١٢٣٤٥٦٧٨٩".indexOf(digit))
    .replace(/٫/g, ".")
    .replace(/٬/g, ",");

const clean = (text) => String(text ?? "").replace(/[\uFEFF\u200E\u200F]/g, "").trim();

// Splits the text into rows, respecting quotes. Works with , ; and tab.
export function parseRows(text) {
  const firstLine = text.split(/\r?\n/).find((line) => line.trim()) || "";
  const delimiter = [",", ";", "\t"].sort(
    (a, b) => firstLine.split(b).length - firstLine.split(a).length
  )[0];

  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];

    if (quoted) {
      if (char === '"' && text[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else if (char === '"') quoted = false;
      else cell += char;
    } else if (char === '"') quoted = true;
    else if (char === delimiter) {
      row.push(clean(cell));
      cell = "";
    } else if (char === "\n") {
      row.push(clean(cell));
      rows.push(row);
      row = [];
      cell = "";
    } else cell += char;
  }

  row.push(clean(cell));
  rows.push(row);
  return rows.filter((cells) => cells.some(Boolean));
}

export function parseAmount(raw) {
  const text = toLatinDigits(clean(raw));
  if (!text) return null;

  const negative = /^\(.*\)$/.test(text) || /-/.test(text);
  let digits = text.replace(/[^\d.,]/g, "");
  // "1.234,56" and "12,50" use a comma for decimals.
  if (/,\d{1,2}$/.test(digits)) digits = digits.replace(/\./g, "").replace(",", ".");
  digits = digits.replace(/,/g, "");

  const value = Number(digits);
  if (!digits || !Number.isFinite(value)) return null;
  return negative ? -value : value;
}

// Accepts 2026-12-31 and 31/12/2026 (day first, as used in Saudi Arabia).
export function parseDate(raw) {
  const text = toLatinDigits(clean(raw));
  let match = text.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
  let year, month, day;

  if (match) [, year, month, day] = match.map(Number);
  else {
    match = text.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})/);
    if (!match) return null;
    [, day, month, year] = match.map(Number);
  }

  const date = new Date(Date.UTC(year, month - 1, day));
  const valid =
    year >= 1990 && year <= 2100 && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
  return valid ? date.toISOString().slice(0, 10) : null;
}

function findColumns(cells) {
  const found = {};
  cells.forEach((cell, index) => {
    const name = cell.toLowerCase().replace(/\s*\(.*\)$/, "");
    Object.entries(COLUMNS).forEach(([key, names]) => {
      if (found[key] === undefined && names.includes(name)) found[key] = index;
    });
  });
  return found;
}

export function parseStatement(text) {
  const rows = parseRows(text);

  // Banks often put account details above the table, so look for the header.
  const headerIndex = rows.slice(0, 30).findIndex((cells) => {
    const columns = findColumns(cells);
    return (
      columns.date !== undefined &&
      (columns.amount !== undefined || columns.debit !== undefined || columns.credit !== undefined)
    );
  });

  if (headerIndex === -1) {
    throw new Error("No date and amount columns found. Download the template to see the format.");
  }

  const columns = findColumns(rows[headerIndex]);
  const transactions = [];
  let skipped = 0;

  rows.slice(headerIndex + 1).forEach((cells) => {
    const at = (key) => (columns[key] === undefined ? "" : cells[columns[key]] ?? "");
    const date = parseDate(at("date"));

    let amount;
    if (columns.amount !== undefined) {
      amount = parseAmount(at("amount"));
      if (columns.type !== undefined && amount !== null) {
        const income = INCOME_WORDS.includes(clean(at("type")).toLowerCase());
        amount = income ? Math.abs(amount) : -Math.abs(amount);
      }
    } else {
      amount = Math.abs(parseAmount(at("credit")) || 0) - Math.abs(parseAmount(at("debit")) || 0);
    }

    if (!date || !amount) {
      skipped += 1;
      return;
    }

    transactions.push({
      date,
      description: at("description") || "No description",
      category: at("category"),
      type: amount > 0 ? "income" : "expense",
      amount: Math.abs(amount),
    });
  });

  if (transactions.length === 0) {
    throw new Error("The file has no rows with a date and an amount.");
  }

  return { transactions, skipped };
}

// Statements exported on older Windows systems use the Arabic code page.
export async function readTextFile(file) {
  const buffer = await file.arrayBuffer();
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(buffer);
  } catch {
    return new TextDecoder("windows-1256").decode(buffer);
  }
}

// Quotes cells and stops spreadsheet apps from running text as a formula.
export function toCsv(rows) {
  return rows
    .map((cells) =>
      cells
        .map((cell) => {
          let text = String(cell ?? "");
          if (typeof cell === "string" && /^[=+\-@\t]/.test(text)) text = `'${text}`;
          return `"${text.replace(/"/g, '""')}"`;
        })
        .join(",")
    )
    .join("\n");
}

export function downloadCsv(name, text) {
  const url = URL.createObjectURL(new Blob(["\uFEFF", text], { type: "text/csv" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}
