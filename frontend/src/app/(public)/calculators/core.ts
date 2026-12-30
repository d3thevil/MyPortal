export function check(
  ok: unknown,
  message = "Check the input range.",
): asserts ok {
  if (!ok) throw Error(message);
}
export function finite(x: number) {
  check(
    Number.isFinite(x),
    "Undefined or out of range. Check divisors and function domains.",
  );
  return x;
}
export function factorial(n: number) {
  check(
    Number.isInteger(n) && n >= 0 && n <= 170,
    "Use a whole number from 0 to 170.",
  );
  let f = 1;
  while (n > 1) f *= n--;
  return f;
}
export function evaluate(source: string, degrees = true, ans = 0) {
  check(source.length <= 300, "Limit expressions to 300 characters.");
  const tokens =
    source
      .toLowerCase()
      .match(/(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?|[a-z]+|[^\s]/g) ?? [];
  let i = 0;
  const angle = degrees ? Math.PI / 180 : 1;
  const funcs: Record<string, (x: number) => number> = {
    sin: (x) => Math.sin(x * angle),
    cos: (x) => Math.cos(x * angle),
    tan: (x) => {
      check(
        Math.abs(Math.cos(x * angle)) > 1e-14,
        "Tangent is undefined here.",
      );
      return Math.tan(x * angle);
    },
    asin: (x) => Math.asin(x) / angle,
    acos: (x) => Math.acos(x) / angle,
    atan: (x) => Math.atan(x) / angle,
    sinh: Math.sinh,
    cosh: Math.cosh,
    tanh: Math.tanh,
    ln: Math.log,
    log: Math.log10,
    sqrt: Math.sqrt,
    inv: (x) => 1 / x,
    abs: Math.abs,
  };
  function take(t: string) {
    if (tokens[i] !== t) return false;
    i++;
    return true;
  }
  function expr(min = 0): number {
    const t = tokens[i++];
    let x: number;
    if (t === "-" || t === "+") x = (t === "-" ? -1 : 1) * expr(3);
    else if (t === "pi" || t === "π") x = Math.PI;
    else if (t === "e") x = Math.E;
    else if (t === "ans") x = ans;
    else if (t === "(") {
      x = expr();
      check(take(")"), "Close the parentheses.");
    } else if (Object.hasOwn(funcs, t) || t === "root" || t === "base") {
      check(take("("), "Expected (");
      const a = expr();
      if (t === "root" || t === "base") {
        check(take(","), "Separate arguments with a comma.");
        const b = expr();
        if (t === "root") {
          check(Number.isInteger(b) && b > 0);
          x = a < 0 && b % 2 ? -((-a) ** (1 / b)) : a ** (1 / b);
        } else {
          check(b > 0 && b !== 1);
          x = Math.log(a) / Math.log(b);
        }
      } else x = funcs[t](a);
      check(take(")"), "Close the function with ).");
    } else {
      check(
        t && Number.isFinite(Number(t)),
        "Enter a number or supported function.",
      );
      x = Number(t);
    }
    finite(x);
    while (i < tokens.length) {
      if (take("!")) {
        x = factorial(x);
        continue;
      }
      const op = tokens[i],
        p =
          op === "^"
            ? 3
            : op === "*" || op === "/"
              ? 2
              : op === "+" || op === "-"
                ? 1
                : 0;
      if (!p || p < min) break;
      i++;
      const y = expr(op === "^" ? p : p + 1);
      x = finite(
        op === "^"
          ? x ** y
          : op === "*"
            ? x * y
            : op === "/"
              ? x / y
              : op === "+"
                ? x + y
                : x - y,
      );
    }
    return x;
  }
  const result = expr();
  check(i === tokens.length, "Check operators and parentheses.");
  return result;
}
export type Output = Record<string, number | string>;
export type Tool = {
  slug: string;
  name: string;
  group: string;
  formula: string;
  fields: string[];
  defaults: number[];
  choices?: Record<string, Record<string, number>>;
  money?: boolean;
  run?: (...v: number[]) => Output;
  units?: Record<string, number>;
  tags?: string;
};
export function tool(
  group: string,
  name: string,
  formula: string,
  fields: string,
  defaults: number[],
  run?: (...v: number[]) => Output,
  tags = "",
): Tool {
  return {
    slug: name.toLowerCase().replaceAll(" ", "-"),
    group,
    name,
    formula,
    fields: fields ? fields.split("|") : [],
    defaults,
    run,
    tags,
  };
}
export function emi(p: number, r: number, n: number) {
  check(
    p > 0 && r >= 0 && Number.isInteger(n) && n > 0 && n <= 1200,
    "Use positive principal, nonnegative rate and 1–1200 whole months.",
  );
  const m = r / 1200;
  return m ? (p * m) / -Math.expm1(-n * Math.log1p(m)) : p / n;
}
export const mini = [
  tool("Basic", "Standard", "Use parentheses to group terms.", "", []),
  tool(
    "Basic",
    "Percentage",
    "Amount × percentage ÷ 100",
    "Amount|Percentage (%)",
    [500, 20],
    (a, b) => ({ Result: (a * b) / 100 }),
  ),
  {
    ...tool(
      "Finance",
      "Loan EMI",
      "Fixed loan · monthly rate i = annual % ÷ 1200. Payment = Pi / (1 − (1+i)⁻ⁿ), or P/n at zero interest. No fees.",
      "Principal|Annual rate (%)|Months",
      [120000, 8, 12],
      (p, r, n) => {
        const m = emi(p, r, n);
        return {
          "Monthly EMI": m,
          Interest: r ? m * n - p : 0,
          Repayment: m * n,
        };
      },
      "loan emi mortgage home loan car loan personal loan education loan installments",
    ),
    slug: "emi",
    money: true,
  },
];
export function unit(
  name: string,
  units: Record<string, number>,
  tags = "",
): Tool {
  return {
    ...tool(
      "Units",
      name,
      "Value × source factor ÷ target factor",
      "",
      [],
      undefined,
      tags,
    ),
    units,
  };
}
export const lengthTool = unit(
  "Length",
  {
    km: 1000,
    m: 1,
    cm: 0.01,
    mm: 0.001,
    in: 0.0254,
    ft: 0.3048,
    yd: 0.9144,
    mi: 1609.344,
    nmi: 1852,
  },
  "height distance miles feet inch",
);
export function convert(
  x: number,
  a: string,
  b: string,
  u: Record<string, number>,
) {
  check(Object.hasOwn(u, a) && Object.hasOwn(u, b), "Choose a listed unit.");
  if ("Kelvin" in u) {
    const offset: Record<string, number> = {
      Celsius: 273.15,
      Fahrenheit: 459.67,
      Kelvin: 0,
      Rankine: 0,
    };
    const k = (x + offset[a]) * u[a];
    check(k >= 0, "Below absolute zero.");
    return finite(k / u[b] - offset[b]);
  }
  return finite((x * u[a]) / u[b]);
}
