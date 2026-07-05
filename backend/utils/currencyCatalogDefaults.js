const CurrencyCatalog = require("../models/currencyCatalogModel");

const DEFAULT_CURRENCIES = [
  { code: "TOMAN", nameFa: "تومان", symbol: "تومان", sortOrder: 1 },
  { code: "RIAL", nameFa: "ریال", symbol: "ریال", sortOrder: 2 },
  { code: "DOLLAR", nameFa: "دلار", symbol: "$", sortOrder: 3 },
  { code: "EURO", nameFa: "یورو", symbol: "€", sortOrder: 4 },
];

async function ensureDefaultCurrencyCatalogs() {
  for (const item of DEFAULT_CURRENCIES) {
    await CurrencyCatalog.updateOne(
      { code: item.code },
      {
        $setOnInsert: {
          code: item.code,
          nameFa: item.nameFa,
          symbol: item.symbol,
          sortOrder: item.sortOrder,
          isActive: true,
        },
      },
      { upsert: true }
    );
  }
}

module.exports = { ensureDefaultCurrencyCatalogs, DEFAULT_CURRENCIES };
