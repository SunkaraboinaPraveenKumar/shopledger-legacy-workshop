'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var pricing = require('../lib/pricing');
var invoice = require('../lib/invoice');
var reports = require('../lib/reports');

function orderWith(coupon) {
  var items = [
    { id: 1, sku: 'GRN-TEST', name: 'Rice', hsn: '1006', price: 500, qty: 1 },
    { id: 2, sku: 'BEV-TEST', name: 'Tea', hsn: '0902', price: 500, qty: 1 }
  ];
  var totals = pricing.computeTotals(items, coupon || '');

  return {
    id: 1,
    date: '01/01/2025',
    customer: 'In-memory customer',
    status: 'completed',
    items: items,
    coupon: coupon || '',
    subtotal: totals.subtotal,
    discount: totals.discount,
    tax: totals.tax,
    total: totals.total
  };
}

test('invoice figures match ledger HSN rates when no coupon is applied', function () {
  var order = orderWith('');
  var ledger = pricing.computeTotals(order.items, '');
  var printedInvoice = invoice.computeInvoiceFigures(order);

  assert.equal(ledger.tax, 115);
  assert.equal(ledger.total, 1115);
  assert.deepEqual(ledger.lines.map(function (line) { return line.gstPercent; }), [5, 18]);

  assert.equal(printedInvoice.tax, ledger.tax);
  assert.equal(printedInvoice.total, ledger.total);
  assert.equal(printedInvoice.cgst, ledger.cgst);
  assert.equal(printedInvoice.sgst, ledger.sgst);
  assert.deepEqual(printedInvoice.rows.map(function (row) { return row.gstPercent; }), [5, 18]);
  assert.deepEqual(printedInvoice.rows.map(function (row) { return row.lineTax; }), [25, 90]);
});

test('invoice WELCOME discount and GST breakdown match the ledger', function () {
  var order = orderWith('WELCOME');
  var ledger = pricing.computeTotals(order.items, 'WELCOME');
  var printedInvoice = invoice.computeInvoiceFigures(order);

  assert.equal(ledger.discount, 50);
  assert.equal(ledger.tax, 109.25);
  assert.equal(ledger.total, 1059.25);

  assert.equal(printedInvoice.discount, ledger.discount);
  assert.equal(printedInvoice.tax, ledger.tax);
  assert.equal(printedInvoice.total, ledger.total);
  assert.equal(printedInvoice.cgst, ledger.cgst);
  assert.equal(printedInvoice.sgst, ledger.sgst);
  assert.deepEqual(printedInvoice.rows.map(function (row) { return row.lineDiscount; }), [25, 25]);
  assert.deepEqual(printedInvoice.rows.map(function (row) { return row.taxable; }), [475, 475]);
  assert.deepEqual(printedInvoice.rows.map(function (row) { return row.lineTax; }), [23.75, 85.5]);

  var html = invoice.render(order);
  assert.match(html, /Coupon Share/);
  assert.match(html, /Taxable/);
  assert.match(html, /₹475\.00/);
  assert.match(html, /₹23\.75/);
  assert.doesNotMatch(html, /Accountant Reconciliation Notice/);
});

test('FLAT50 reconciliation matches the in-memory order ledger', function () {
  var order = orderWith('FLAT50');
  var result = reports.getGstReconciliation({ orders: [order] });

  assert.equal(order.discount, 50);
  assert.equal(order.tax, 109.25);
  assert.equal(order.total, 1059.25);
  assert.equal(result.totalChecked, 1);
  assert.equal(result.mismatchCount, 0);
  assert.equal(result.rows[0].invoiceTax, order.tax);
  assert.equal(result.rows[0].invoiceTotal, order.total);
  assert.equal(result.rows[0].delta, 0);
  assert.equal(result.rows[0].matched, true);
});
