const CURRENCY_LABELS_FA = {
  TOMAN: "تومان",
  IRT: "تومان",
  RIAL: "ریال",
  IRR: "ریال",
  DOLLAR: "دلار",
  USD: "دلار",
  EURO: "یورو",
  EUR: "یورو",
};

export const getCurrencyLabelFa = (currency) => {
  const code = String(currency || "IRT").trim().toUpperCase();
  return CURRENCY_LABELS_FA[code] || code;
};

export const formatPriceFa = (value, currency = "IRT") => {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "—";
  try {
    return `${amount.toLocaleString("fa-IR")} ${getCurrencyLabelFa(currency)}`;
  } catch {
    return `${amount} ${getCurrencyLabelFa(currency)}`;
  }
};
