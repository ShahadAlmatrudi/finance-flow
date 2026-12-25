import test from "node:test";
import assert from "node:assert/strict";
import { TEMPLATE, parseAmount, parseDate, parseStatement, toCsv } from "./csv.js";

test("reads the template", () => {
  const { transactions } = parseStatement(TEMPLATE);
  assert.equal(transactions.length, 2);
  assert.deepEqual(transactions[1], {
    date: "2026-12-03",
    description: "Groceries",
    category: "Food & Dining",
    type: "expense",
    amount: 215.5,
  });
});

test("reads amounts in the formats banks use", () => {
  assert.equal(parseAmount("1,234.50"), 1234.5);
  assert.equal(parseAmount("(75.00)"), -75);
  assert.equal(parseAmount("SAR -12.5"), -12.5);
  assert.equal(parseAmount("1.234,56"), 1234.56);
  assert.equal(parseAmount("١٬٢٣٤٫٥"), 1234.5);
  assert.equal(parseAmount("abc"), null);
});

test("reads dates day first and rejects impossible ones", () => {
  assert.equal(parseDate("03/12/2026"), "2026-12-03");
  assert.equal(parseDate("2026-12-31"), "2026-12-31");
  assert.equal(parseDate("31/02/2026"), null);
  assert.equal(parseDate("1448/07/16"), null);
});

test("finds the table under account details, with debit and credit columns", () => {
  const { transactions, skipped } = parseStatement(
    'Account;123\n"Date";"Details";"Debit";"Credit"\n01/12/2026;"Cafe; Best";25,00;\n02/12/2026;Salary;;6500\nTotal;;;\n'
  );
  assert.deepEqual(transactions.map((t) => [t.description, t.type, t.amount]), [
    ["Cafe; Best", "expense", 25],
    ["Salary", "income", 6500],
  ]);
  assert.equal(skipped, 1);
});

test("reads Arabic headers", () => {
  assert.equal(parseStatement("التاريخ,البيان,المبلغ\n01/12/2026,بقالة,-40").transactions[0].amount, 40);
});

test("explains when the columns are missing", () => {
  assert.throws(() => parseStatement("a,b\n1,2"), /date and amount columns/);
});

test("exported text cannot run as a spreadsheet formula", () => {
  assert.equal(toCsv([["=1+1", -5]]), `"'=1+1","-5"`);
});
