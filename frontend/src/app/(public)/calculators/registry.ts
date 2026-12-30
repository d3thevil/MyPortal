import {
  tool,
  unit,
  lengthTool,
  mini,
  check,
  factorial,
  type Tool,
} from "./core";
import { financeTools } from "./finance";
const pi = Math.PI;
const positive = (...xs: number[]) =>
  check(
    xs.every((x) => x > 0),
    "Use positive values.",
  );
const natural = (x: number) =>
  check(Number.isSafeInteger(x) && x > 0, "Use a positive whole number.");
const area = {
  "m²": 1,
  "ft²": 0.09290304,
  "yd²": 0.83612736,
  "km²": 1e6,
  acre: 4046.8564224,
  hectare: 10000,
  cent: 40.468564224,
  gaj: 0.83612736,
};
const metric = (symbol: string) => ({
  [symbol]: 1,
  ["m" + symbol]: 0.001,
  ["µ" + symbol]: 1e-6,
  ["n" + symbol]: 1e-9,
  ["p" + symbol]: 1e-12,
  ["k" + symbol]: 1000,
  ["M" + symbol]: 1e6,
});
export const tools: Tool[] = [
  ...mini,
  ...financeTools,
  tool(
    "Basic",
    "Scientific",
    "Powers precede multiplication. Use * for multiplication, ^ for powers and ! for factorial.",
    "",
    [],
  ),
  tool(
    "Basic",
    "Percentage Change",
    "(New − original) / original × 100",
    "Original|New",
    [80, 100],
    (a, b) => {
      positive(a);
      return { "Change (%)": ((b - a) / a) * 100 };
    },
  ),
  tool("Basic", "Proportion", "a/b = c/x", "a|b|c", [2, 3, 6], (a, b, c) => {
    positive(a, b, c);
    return { x: (b * c) / a };
  }),
  tool(
    "Basic",
    "Power",
    "Base raised to exponent",
    "Base|Exponent",
    [2, 8],
    (a, b) => ({ Result: a ** b }),
  ),
  tool(
    "Basic",
    "Logarithm",
    "ln(x) / ln(base)",
    "x|Base",
    [100, 10],
    (a, b) => ({ Result: Math.log(a) / Math.log(b) }),
  ),
  tool(
    "Basic",
    "Modulo",
    "Least nonnegative remainder for a positive divisor",
    "Dividend|Divisor",
    [17, 5],
    (a, b) => {
      positive(b);
      return { Result: a % b < 0 ? (a % b) + b : a % b };
    },
  ),
  ...Object.entries({
    "Square Root": Math.sqrt,
    "Cube Root": Math.cbrt,
    "Absolute Value": Math.abs,
    Factorial: factorial,
    "Scientific Notation": (a: number) => a.toExponential(),
  }).map(([name, fn]) =>
    tool("Basic", name, name + " of x", "x", [9], (a) => ({ Result: fn(a) })),
  ),
  tool(
    "Basic",
    "Significant Figures",
    "Round to 1–15 significant figures",
    "Number|Figures",
    [12.3456, 3],
    (a, b) => {
      natural(b);
      check(b <= 15);
      return { Result: a.toPrecision(b) };
    },
  ),
  tool(
    "Basic",
    "Rounding",
    "Round to 0–15 decimal places (binary floating point)",
    "Number|Places",
    [12.3456, 2],
    (a, b) => {
      check(Number.isInteger(b) && b >= 0 && b <= 15);
      return { Result: a.toFixed(b) };
    },
  ),
  lengthTool,
  unit("Area", area, "land"),
  unit(
    "Weight",
    {
      kg: 1,
      g: 0.001,
      mg: 0.000001,
      t: 1000,
      lb: 0.45359237,
      oz: 0.028349523125,
      stone: 6.35029318,
      carat: 0.0002,
    },
    "mass pounds",
  ),
  {
    ...unit("Temperature", {
      Celsius: 1,
      Fahrenheit: 5 / 9,
      Kelvin: 1,
      Rankine: 5 / 9,
    }),
    formula:
      "Convert through kelvin: K = °C + 273.15 = (°F + 459.67) × 5/9 = °R × 5/9.",
  },
  unit("Volume", {
    L: 1,
    mL: 0.001,
    "m³": 1000,
    "US gal": 3.785411784,
    "UK gal": 4.54609,
    "ft³": 28.316846592,
  }),
  unit("Speed", { "km/h": 1, "m/s": 3.6, mph: 1.609344, knot: 1.852 }),
  unit("Time", {
    hour: 3600,
    minute: 60,
    second: 1,
    ms: 0.001,
    day: 86400,
    week: 604800,
  }),
  unit("Pressure", {
    Pa: 1,
    kPa: 1000,
    bar: 100000,
    atm: 101325,
    psi: 6894.757293168,
  }),
  unit("Energy", {
    J: 1,
    kJ: 1000,
    Wh: 3600,
    kWh: 36e5,
    "kcal (thermochemical)": 4184,
  }),
  unit("Power Units", metric("W")),
  unit("Force", { N: 1, kN: 1000, kgf: 9.80665, lbf: 4.4482216152605 }),
  unit("Torque", { "N·m": 1, "lbf·ft": 1.3558179483314, "N·cm": 0.01 }),
  unit("Angle", { degree: 1, radian: 180 / pi, turn: 360, grad: 0.9 }),
  unit("Frequency", metric("Hz")),
  unit("Density", {
    "kg/m³": 1,
    "g/cm³": 1000,
    "lb/ft³": 0.45359237 / 0.028316846592,
  }),
  unit("Acceleration", { "m/s²": 1, g: 9.80665, "ft/s²": 0.3048 }),
  unit(
    "Digital Storage",
    {
      byte: 1,
      bit: 0.125,
      KB: 1e3,
      MB: 1e6,
      GB: 1e9,
      TB: 1e12,
      PB: 1e15,
      KiB: 1024,
      MiB: 1024 ** 2,
      GiB: 1024 ** 3,
      TiB: 1024 ** 4,
      PiB: 1024 ** 5,
    },
    "decimal binary",
  ),
  unit("Data Transfer", {
    Mbps: 1,
    "MB/s": 8,
    Gbps: 1000,
    kbps: 0.001,
    bps: 1e-6,
  }),
  unit("Cooking", {
    mL: 1,
    L: 1000,
    "US customary cup": 236.5882365,
    "US tbsp": 14.78676478125,
    "US tsp": 4.92892159375,
    "metric cup (250 mL)": 250,
  }),
  unit("Current", metric("A")),
  unit("Voltage", metric("V")),
  unit("Resistance", metric("Ω")),
  unit("Capacitance", metric("F")),
  unit("Inductance", metric("H")),
  unit("Magnetic Flux Density", { T: 1, mT: 0.001, gauss: 0.0001 }),
  unit("Illuminance", { lux: 1, "foot-candle": 1 / 0.09290304 }),
  unit("Dynamic Viscosity", { "Pa·s": 1, poise: 0.1, cP: 0.001 }),
  unit("CSS Length", { px: 1, pt: 96 / 72, pc: 16, in: 96, cm: 96 / 2.54 }),
  tool(
    "Units",
    "Pixel to REM",
    "Pixels ÷ root font size",
    "Pixels|Root size (px)",
    [24, 16],
    (a, b) => {
      positive(b);
      return { rem: a / b };
    },
  ),
  tool(
    "Finance",
    "Simple Interest",
    "Principal × annual % × years ÷ 100",
    "Principal|Annual %|Years",
    [10000, 5, 3],
    (a, b, c) => {
      positive(a);
      check(c >= 0);
      return { Interest: (a * b * c) / 100 };
    },
  ),
  tool(
    "Finance",
    "Compound Interest",
    "Annual compounding: P(1 + rate/100)ʸ",
    "Principal|Annual %|Years",
    [10000, 5, 3],
    (a, b, c) => {
      positive(a);
      check(c >= 0 && b >= -100);
      return { Balance: a * (1 + b / 100) ** c };
    },
    "investment future value",
  ),
  tool(
    "Finance",
    "SIP",
    "Beginning-of-month deposits. Nominal annual rate divided by 12; constant monthly compounding, no fees or taxes.",
    "Monthly deposit|Annual %|Years",
    [5000, 10, 10],
    (a, b, c) => {
      positive(a);
      natural(c);
      check(c <= 100 && b > -100);
      const i = b / 1200,
        n = 12 * c,
        total = i ? (a * (1 + i) * Math.expm1(n * Math.log1p(i))) / i : a * n;
      return { Maturity: total, Invested: a * n, Gain: total - a * n };
    },
    "investment mutual fund",
  ),
  tool(
    "Finance",
    "ROI",
    "Net gain ÷ initial cost × 100",
    "Initial cost|Final value",
    [100, 130],
    (a, b) => {
      positive(a);
      return { "ROI (%)": ((b - a) / a) * 100 };
    },
    "investment",
  ),
  tool(
    "Finance",
    "CAGR",
    "(End / start)^(1 / years) − 1",
    "Start|End|Years",
    [100, 150, 3],
    (a, b, c) => {
      positive(a, c);
      check(b >= 0);
      return { "CAGR (%)": 100 * ((b / a) ** (1 / c) - 1) };
    },
    "investment",
  ),
  tool(
    "Finance",
    "Emergency Fund",
    "Monthly spending × months of cover",
    "Monthly spending|Months",
    [25000, 6],
    (a, b) => {
      positive(a, b);
      return { Target: a * b };
    },
  ),
  tool(
    "Finance",
    "Net Worth",
    "Assets minus liabilities",
    "Assets|Liabilities",
    [50000, 20000],
    (a, b) => {
      check(a >= 0 && b >= 0);
      return { Balance: a - b };
    },
  ),
  ...["GST", "Reverse GST"].map((name, i) =>
    tool(
      "Business",
      name,
      `${i ? "Divide inclusive price by" : "Multiply taxable price by"} (1 + rate/100). One user-supplied rate, example only. Choose either equal local halves or full interstate tax, not both. No statutory rates assumed.`,
      `${i ? "Inclusive" : "Taxable"} price|Example rate (%)`,
      [i ? 1180 : 1000, 18],
      (p, r) => {
        check(p >= 0 && r >= 0);
        const a = i ? p / (1 + r / 100) : p,
          t = (a * r) / 100;
        return {
          Taxable: a,
          Tax: t,
          Final: a + t,
          CGST: t / 2,
          SGST: t / 2,
          "Alternative IGST": t,
        };
      },
      "tax inclusive exclusive",
    ),
  ),
  tool(
    "Business",
    "Discount",
    "Price × (1 − discount/100)",
    "Price|Discount %",
    [500, 20],
    (a, b) => {
      check(a >= 0 && b >= 0 && b <= 100);
      return { Price: a * (1 - b / 100) };
    },
  ),
  tool(
    "Business",
    "Working Capital",
    "Current assets − current liabilities",
    "Current assets|Current liabilities",
    [50000, 10000],
    (a, b) => {
      check(a >= 0 && b >= 0);
      return { Capital: a - b };
    },
  ),
  tool(
    "Business",
    "Revenue",
    "Unit price × quantity",
    "Unit price|Quantity",
    [250, 4],
    (a, b) => {
      check(a >= 0 && b >= 0);
      return { Revenue: a * b };
    },
  ),
  tool(
    "Math",
    "Linear Equation",
    "ax + b = 0 → x = −b/a",
    "a|b",
    [2, -8],
    (a, b) => {
      check(a !== 0, b ? "No solution" : "Infinitely many solutions");
      return { x: -b / a };
    },
  ),
  tool(
    "Math",
    "Probability",
    "Favorable ÷ total equally likely outcomes",
    "Favorable|Total",
    [2, 6],
    (a, b) => {
      natural(b);
      check(Number.isInteger(a) && a >= 0 && a <= b);
      return { Probability: a / b };
    },
  ),
  tool(
    "Math",
    "Z Score",
    "(Value − mean) / standard deviation",
    "Value|Mean|Standard deviation",
    [75, 60, 10],
    (a, b, c) => {
      positive(c);
      return { z: (a - b) / c };
    },
  ),
  tool(
    "Everyday",
    "Split Bill",
    "Bill × (1 + tip/100) ÷ people",
    "Bill|Tip %|People",
    [600, 10, 3],
    (a, b, c) => {
      natural(c);
      check(a >= 0 && b >= 0);
      return { Tip: (a * b) / 100, "Per person": (a * (1 + b / 100)) / c };
    },
  ),
  tool(
    "Everyday",
    "Travel Time",
    "Distance ÷ constant speed",
    "Distance (km)|Speed (km/h)",
    [120, 60],
    (a, b) => {
      positive(b);
      check(a >= 0);
      return { Hours: a / b };
    },
  ),
  tool(
    "Everyday",
    "Reading Time",
    "Words ÷ reading speed",
    "Words|Words per minute",
    [1000, 200],
    (a, b) => {
      natural(a);
      positive(b);
      return { Minutes: a / b };
    },
  ),
  tool(
    "Engineering",
    "Ohms Law",
    "DC: V = IR, P = I²R",
    "Current (A)|Resistance (Ω)",
    [2, 10],
    (i, r) => {
      positive(r);
      return { Volts: i * r, Watts: i * i * r };
    },
  ),
  tool(
    "Engineering",
    "Kinetic Energy",
    "Classical KE = ½mv²",
    "Mass (kg)|Speed (m/s)",
    [10, 5],
    (a, b) => {
      positive(a);
      check(b >= 0);
      return { Joules: (a * b * b) / 2 };
    },
  ),
  tool(
    "Engineering",
    "Momentum",
    "Linear momentum = mass × velocity",
    "Mass (kg)|Velocity (m/s)",
    [10, 5],
    (a, b) => {
      positive(a);
      return { "kg·m/s": a * b };
    },
  ),
  tool(
    "Digital",
    "Number System",
    "Nonnegative safe integer to binary, octal and hexadecimal",
    "Decimal",
    [255],
    (a) => {
      check(Number.isSafeInteger(a) && a >= 0);
      return {
        Binary: a.toString(2),
        Octal: a.toString(8),
        Hex: a.toString(16).toUpperCase(),
      };
    },
    "programmer hex binary octal",
  ),
];
export const groups = Array.from(new Set(tools.map((t) => t.group)));
