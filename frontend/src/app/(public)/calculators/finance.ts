import { check, emi, finite, tool, type Tool } from "./core";

const compounding = {
  Monthly: 12,
  Quarterly: 4,
  "Half-yearly": 2,
  Annually: 1,
};

function deposit(recurring: boolean): Tool {
  const slug = recurring ? "rd" : "fd";
  return {
    ...tool(
      "Finance",
      recurring ? "Recurring Deposit (RD)" : "Fixed Deposit (FD)",
      (recurring
        ? "Deposit D at the start of each month. Maturity = D × q × (qⁿ − 1) / (q − 1)."
        : "Deposit D once. Maturity = D × qⁿ.") +
        " For n months and k compounding periods per year, q = (1 + annual % / (100 × k))^(k / 12). At 0%, maturity equals deposits. Assumes reinvestment and fractional periods, before tax or fees. Example rate only; bank rounding and day counts may differ.",
      `${recurring ? "Monthly deposit" : "Initial deposit"}|Annual rate (%)|Months|Compounding`,
      [recurring ? 5000 : 100000, 7, 12, 4],
      (amount, rate, months, periods) => {
        check(
          amount > 0 && Number.isFinite(amount),
          "Enter a positive deposit.",
        );
        check(
          rate >= 0 && Number.isFinite(rate),
          "Enter a nonnegative annual rate.",
        );
        check(
          Number.isInteger(months) && months >= 1 && months <= 1200,
          "Enter 1–1200 whole months.",
        );
        check(
          Object.values(compounding).includes(periods),
          "Choose a compounding frequency.",
        );
        const invested = amount * (recurring ? months : 1);
        const logQ = (Math.log1p(rate / (100 * periods)) * periods) / 12;
        const gain = Math.expm1(months * logQ);
        const maturity = finite(
          !logQ
            ? invested
            : recurring
              ? amount * Math.exp(logQ) * (gain / Math.expm1(logQ))
              : amount * (1 + gain),
        );
        return {
          "Maturity value": maturity,
          "Total deposited": invested,
          "Interest earned": recurring
            ? Math.max(0, maturity - invested)
            : amount * gain,
        };
      },
      `${slug} investment savings bank deposit interest`,
    ),
    slug,
    choices: { Compounding: compounding },
    money: true,
  };
}

export const financeTools: Tool[] = [
  deposit(false),
  deposit(true),
  {
    ...tool(
      "Finance",
      "Loan Comparison",
      "Compare the same principal at two fixed annual rates. Monthly EMI = Pi / (1 − (1+i)⁻ⁿ), where i = annual % / 1200. At zero interest EMI = P/n. Compare unrounded payments × months, excluding fees, insurance and prepayments.",
      "Principal|Loan A rate (%)|Loan A months|Loan B rate (%)|Loan B months",
      [500000, 9, 36, 8, 48],
      (p, ra, na, rb, nb) => {
        const a = emi(p, ra, na),
          b = emi(p, rb, nb);
        const totalA = finite(ra ? a * na : p),
          totalB = finite(rb ? b * nb : p);
        return {
          "Total repayment difference": Math.abs(totalA - totalB),
          "Lower repayment":
            totalA === totalB ? "Equal" : totalA < totalB ? "Loan A" : "Loan B",
          "A · Monthly EMI": a,
          "B · Monthly EMI": b,
          "A · Interest": totalA - p,
          "B · Interest": totalB - p,
          "A · Total repayment": totalA,
          "B · Total repayment": totalB,
        };
      },
      "compare loan emi mortgage home car personal education",
    ),
    money: true,
  },
];
