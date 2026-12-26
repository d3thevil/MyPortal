const starters: Record<string, string> = {
  "Hello world": `// Press Ctrl / Cmd + Enter to run
function sum(a, b) {
  return a + b;
}

console.log("Hello MyPortal!");
console.log(sum(10, 20));`,
  Variables: `const language = "JavaScript";\nlet version = 1;\nconsole.log(language, ++version);`,
  "Arrow functions": `const square = n => n ** 2;\nconsole.log(square(9));`,
  Arrays: `const numbers = [1, 2, 3, 4, 5];\nconst squares = numbers.filter(n => n % 2).map(n => n ** 2);\nconsole.log(squares.reduce((sum, n) => sum + n, 0));`,
  Objects: `const users = [{ name: "Sam", score: 92 }, { name: "Ana", score: 85 }];\nconst { name } = users[0];\nconsole.log(name);\nconsole.table(users);`,
  Loops: `for (let i = 1; i <= 5; i++) console.log(i);`,
  "Reverse a string": `console.log([..."MyPortal"].reverse().join(""));`,
  Fibonacci: `let a = 0, b = 1;\nfor (let i = 0; i < 10; i++) {\n  console.log(a);\n  [a, b] = [b, a + b];\n}`,
  "Binary search": `function find(arr, key) {
  let low = 0, high = arr.length - 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (arr[mid] === key) return mid;
    if (arr[mid] < key) low = mid + 1;
    else high = mid - 1;
  }
  return -1;
}
console.log(find([1, 3, 5, 7], 5));`,
  "Bubble sort": `const arr = [5, 2, 9, 1];
for (let i = arr.length; i > 1; i--) {
  for (let j = 1; j < i; j++) {
    if (arr[j - 1] > arr[j]) {
      [arr[j - 1], arr[j]] = [arr[j], arr[j - 1]];
    }
  }
}
console.log(arr);`,
  Factorial: `const factorial = n => n <= 1 ? 1 : n * factorial(n - 1);\nconsole.log(factorial(5));`,
  "Async / await": `console.info("Waiting…");\nawait new Promise(resolve => setTimeout(resolve, 300));\nconsole.log("Done!");`,
  Classes: `class Counter {\n  value = 0;\n  next() { return ++this.value; }\n}\nconst counter = new Counter();\nconsole.log(counter.next(), counter.next());`,
  "Error handling": `try {\n  JSON.parse("invalid");\n} catch (error) {\n  console.warn(error.message);\n}`,
};

function practice(question: string, code: string, answer: string) {
  return `// ${question}\n\n${code}\n\n// ${answer}`;
}

export const groups: Record<string, Record<string, string>> = {
  "Getting started": starters,
  "Types and output questions": {
    "typeof, null and arrays": practice(
      "Which values are objects?",
      `console.log(typeof null, typeof [], typeof undefined);
console.log(Array.isArray([]), Array.isArray({}));`,
      'typeof null is historically "object". Use Array.isArray for arrays.',
    ),
    "Loose vs strict equality": practice(
      "Predict each comparison.",
      `console.log(0 == false, 0 === false);
console.log(null == undefined, null === undefined);
console.log([] === []);`,
      "true false, true false, false. Separate arrays have distinct identities.",
    ),
    "Type coercion": practice(
      "When does + concatenate?",
      `console.log(1 + 2 + "3");
console.log("1" + 2 + 3);
console.log("10" - 2, Number("10") + 2);`,
      "33 and 123 are strings. Subtraction converts the operands to numbers.",
    ),
    "Truthy and falsy values": practice(
      "Are empty arrays and objects falsy?",
      `for (const x of [0, "", null, undefined, NaN, false, [], {}, "0"]) {
  console.log(x, Boolean(x));
}`,
      'The last three are truthy, including the nonempty string "0".',
    ),
    "NaN and Object.is": practice(
      "Why does equality fail for NaN?",
      `const x = Number("oops");
console.log(x === x, Number.isNaN(x), Object.is(x, x));
console.log(0 === -0, Object.is(0, -0));`,
      "Object.is treats NaN as equal to itself and distinguishes signed zeros.",
    ),
    "Floating-point precision": practice(
      "Is 0.1 + 0.2 exactly 0.3?",
      `const sum = 0.1 + 0.2;
console.log(sum, sum === 0.3);
console.log(Math.abs(sum - 0.3) < Number.EPSILON);`,
      "Binary rounding affects decimal fractions. Choose a tolerance appropriate to the scale.",
    ),
    "Optional chaining and ??": practice(
      "How do you keep a valid zero?",
      `const user = { points: 0 };
console.log(user.points || 10, user.points ?? 10);
console.log(user.address?.city ?? "Unknown");`,
      "|| falls back for any falsy value; ?? only for null or undefined.",
    ),
    "Short-circuit evaluation": practice(
      "Which calls run?",
      `function read() { console.log("called"); return 42; }
console.log(false && read());
console.log("ok" || read());
console.log(null ?? read());`,
      "Only the last expression calls read. Logical operators return operand values.",
    ),
    "BigInt and safe integers": practice(
      "What happens beyond the safe integer range?",
      `const n = Number.MAX_SAFE_INTEGER;
console.log(n + 1 === n + 2);
console.log(String(BigInt(n) + 2n));`,
      "The numbers compare equal. BigInt preserves exact integer arithmetic.",
    ),
    "Symbol keys": practice(
      "Do identical descriptions make symbols equal?",
      `const a = Symbol("id"), b = Symbol("id");
const item = { [a]: 42 };
console.log(a === b, item[a], item[b]);
console.log(Object.keys(item), Reflect.ownKeys(item).length);`,
      "Symbols are unique. Object.keys omits symbol keys.",
    ),
  },
  "Scope, hoisting and closures": {
    "var vs let vs const": practice(
      "Which bindings escape the block?",
      `if (true) {
  var a = 1;
  let b = 2;
  const c = { value: 3 };
  c.value++;
  console.log(c.value);
}
console.log(a, typeof b, typeof c);`,
      "var is function-scoped. const prevents reassignment, not mutation.",
    ),
    "Hoisting and temporal dead zone": practice(
      "What can you read before declaration?",
      `console.log(a);
var a = 1;
try { console.log(b); } catch (e) { console.log(e.name); }
let b = 2;
console.log(b);`,
      "undefined, ReferenceError, 2. The let binding starts uninitialized.",
    ),
    "Function declaration vs expression": practice(
      "Can both functions run before their definitions?",
      `console.log(declared());
function declared() { return 1; }
try { expression(); } catch (e) { console.log(e.name); }
var expression = function () { return 2; };
console.log(expression());`,
      "The declaration is callable immediately. The var binding initially holds undefined.",
    ),
    "Lexical scope and shadowing": practice(
      "Which name does read see?",
      `const name = "outer";
function read() { return name; }
function caller() {
  const name = "inner";
  console.log(name, read());
}
caller();`,
      "inner outer. Scope depends on where a function was defined, not who calls it.",
    ),
    "Closure counter": practice(
      "How can two counters keep independent private state?",
      `function makeCounter() {
  let n = 0;
  return () => ++n;
}
const a = makeCounter(), b = makeCounter();
console.log(a(), a(), b());`,
      "1 2 1. Each call creates a separate captured binding.",
    ),
    "Loop closures: var vs let": practice(
      "Predict the values after both loops finish.",
      `const jobs = [];
for (var i = 0; i < 3; i++) jobs.push(() => i);
for (let j = 0; j < 3; j++) jobs.push(() => j);
console.log(jobs.map(fn => fn()));`,
      "3 3 3 0 1 2. let creates a binding per iteration.",
    ),
    "IIFE and private state": practice(
      "How can a module hide its data?",
      `const store = (() => {
  const data = [];
  return { add: x => data.push(x), read: () => [...data] };
})();
store.add(7);
console.log(store.read(), store.data);`,
      "The immediately invoked function exposes methods but not its internal array.",
    ),
  },
  "Functions and this": {
    "this and detached methods": practice(
      "What happens when a method loses its receiver?",
      `const user = {
  name: "Asha",
  read() { "use strict"; return this?.name; }
};
const detached = user.read;
console.log(user.read(), detached(), detached.bind(user)());`,
      "Asha, undefined, Asha. A bare strict function call has no receiver.",
    ),
    "Arrow functions and lexical this": practice(
      "Can call change an arrow function’s this?",
      `const user = { id: 7, reader() { return () => this.id; } };
const read = user.reader();
console.log(read.call({ id: 9 }));`,
      "7. The arrow captures this from reader.",
    ),
    "call, apply and bind": practice(
      "How do you supply a receiver and arguments?",
      `function add(a, b) { return this.base + a + b; }
const ctx = { base: 5 };
console.log(add.call(ctx, 1, 2));
console.log(add.apply(ctx, [1, 2]));
const plusSix = add.bind(ctx, 1);
console.log(plusSix(2));`,
      "All return 8. bind creates a new function instead of immediately invoking it.",
    ),
    "Rest, spread and defaults": practice(
      "When is a default parameter used?",
      `function sum(first = 10, ...rest) {
  return rest.reduce((total, x) => total + x, first);
}
const values = [2, 3];
console.log(sum(undefined, ...values), sum(0, ...values));`,
      "15 and 5. Rest collects arguments; spread expands them.",
    ),
    Currying: practice(
      "Convert a three-argument sum into chained calls.",
      `const add = a => b => c => a + b + c;
const plusFive = add(2)(3);
console.log(plusFive(4), plusFive(10));`,
      "9 and 15. Each function remembers the preceding arguments.",
    ),
    "Higher-order functions and pipe": practice(
      "How do you compose functions from left to right?",
      `const pipe = (...steps) => value => steps.reduce((x, fn) => fn(x), value);
const transform = pipe(x => x + 1, x => x * 2);
console.log(transform(4));`,
      "10. A higher-order function takes or returns functions.",
    ),
    Memoization: practice(
      "Cache a pure function of one argument.",
      `function memoize(fn) {
  const cache = new Map();
  return x => {
    if (!cache.has(x)) cache.set(x, fn(x));
    return cache.get(x);
  };
}
const square = memoize(x => { console.log("computed"); return x * x; });
console.log(square(0), square(0));`,
      "Computed once. has also handles cached falsy results.",
    ),
    "Implement once": practice(
      "Run a function at most once after a successful call.",
      `function once(fn) {
  let done = false, value;
  return function (...args) {
    if (!done) { value = fn.apply(this, args); done = true; }
    return value;
  };
}
const init = once(x => x * 2);
console.log(init(4), init(9));`,
      "8 8. The closure reuses the first return value.",
    ),
  },
  "Arrays and collections": {
    "map vs forEach": practice(
      "Which method returns a new array?",
      `const nums = [1, 2, 3];
const result = nums.forEach(x => x * 2);
console.log(result, nums.map(x => x * 2), nums);`,
      "forEach ignores callback return values. map collects them.",
    ),
    "map and parseInt trap": practice(
      "Why does map(parseInt) give NaN?",
      `const list = ["10", "10", "10"];
console.log(...list.map(parseInt));
console.log(...list.map(x => parseInt(x, 10)));`,
      "10 NaN 2. map passes the index as the second argument, which parseInt uses as the radix.",
    ),
    "find, filter, some and every": practice(
      "Which methods return a boolean?",
      `const a = [1, 4, 6];
const even = x => x % 2 === 0;
console.log(a.find(even), a.filter(even));
console.log(a.some(even), a.every(even));`,
      "find returns the first match, filter all matches, some and every return booleans.",
    ),
    "slice vs splice": practice(
      "Which method changes the original?",
      `const a = [1, 2, 3, 4];
console.log(a.slice(1, 3), a);
console.log(a.splice(1, 2), a);`,
      "slice uses an exclusive end index. splice removes a count of items in place.",
    ),
    "Numeric sort without mutation": practice(
      "Why might 10 sort before 2?",
      `const a = [10, 2, 1];
console.log([...a].sort());
console.log([...a].sort((x, y) => x - y), a);`,
      "Default sort compares strings. Copy before sorting to preserve the input.",
    ),
    "reduce and group by": practice(
      "Group words by length in one pass.",
      `const groups = ["JS", "cat", "go"].reduce((out, word) => {
  (out[word.length] ??= []).push(word);
  return out;
}, {});
console.log(groups);`,
      "The empty object is the initial accumulator, even for an empty array.",
    ),
    "Set and duplicates": practice(
      "Remove duplicates while preserving order.",
      `const ids = [4, 2, 4, 3, 2];
console.log([...new Set(ids)]);
console.log(new Set([{}, {}]).size);`,
      "4, 2, 3. Distinct objects are not duplicates even with identical properties.",
    ),
    "Map vs WeakMap": practice(
      "Can an object be a key?",
      `const key = {};
const map = new Map([[key, "value"]]);
const weak = new WeakMap([[key, true]]);
console.log(map.get(key), map.get({}), weak.has(key));
console.log(map.size, weak.size);`,
      "Keys use identity. WeakMap does not keep its object keys alive or expose a size.",
    ),
    "for...in vs for...of": practice(
      "Do these loops visit keys or values?",
      `const colors = ["red", "blue"];
for (const key in colors) console.log(key, typeof key);
for (const value of colors) console.log(value);`,
      "for...in enumerates string keys, including inherited enumerable keys. for...of consumes an iterator.",
    ),
    flatMap: practice(
      "Split sentences into a single list of words.",
      `const lines = ["one two", "three four"];
console.log(lines.map(s => s.split(" ")));
console.log(lines.flatMap(s => s.split(" ")));`,
      "flatMap maps then flattens one level.",
    ),
    "Implement map": practice(
      "Map an array without using Array.map. Preserve holes.",
      `function transform(a, fn) {
  const out = new Array(a.length);
  for (let i = 0; i < a.length; i++) {
    if (i in a) out[i] = fn(a[i], i, a);
  }
  return out;
}
const result = transform([1, , 3], x => x * 2);
console.log(result[0], 1 in result, result[2]);`,
      "2 false 6. The missing index stays absent rather than becoming undefined.",
    ),
  },
  "Objects, prototypes and classes": {
    "Destructuring and aliases": practice(
      "Extract nested values without changing the input.",
      `const user = { id: 7, profile: { name: "Jo" }, active: true };
const { id: key, profile: { name, city = "Delhi" }, ...rest } = user;
console.log(key, name, city, rest);`,
      "Renaming creates a local binding. Rest collects the remaining own enumerable properties.",
    ),
    "Passing objects to functions": practice(
      "Does reassigning a parameter change the caller’s variable?",
      `function update(obj) {
  obj.n++;
  obj = { n: 100 };
}
const item = { n: 1 };
update(item);
console.log(item.n);`,
      "2. The reference is passed by value. Mutation is visible, reassignment is local.",
    ),
    "Shallow vs deep copy": practice(
      "Which copies share nested state?",
      `const original = { info: { id: 1 } };
const shallow = { ...original };
const deep = structuredClone(original);
shallow.info.id = 9;
console.log(original.info.id, deep.info.id);`,
      "9 and 1. Spread copies only the outer layer. structuredClone supports cloneable values.",
    ),
    "Object.freeze vs seal": practice(
      "Can existing fields still change?",
      `const sealed = Object.seal({ x: 1 });
const frozen = Object.freeze({ x: 1, inner: { x: 1 } });
console.log(Reflect.set(sealed, "x", 2), Reflect.set(sealed, "y", 3));
console.log(Reflect.set(frozen, "x", 2));
frozen.inner.x++;
console.log(frozen.inner.x);`,
      "Sealing allows writes to writable fields. Freezing is shallow.",
    ),
    "Prototype chain and own keys": practice(
      "What is inherited and what is owned?",
      `const base = { role: "reader" };
const user = Object.create(base);
console.log("role" in user, Object.hasOwn(user, "role"));
user.role = "editor";
console.log(user.role, base.role, Object.keys(user));`,
      "An own property shadows an inherited property without changing the prototype.",
    ),
    "Constructor, new and instanceof": practice(
      "Where is a shared method stored?",
      `function User(name) { this.name = name; }
User.prototype.read = function () { return this.name; };
const a = new User("Ana"), b = new User("Kai");
console.log(a.read(), a.read === b.read, a instanceof User);`,
      "Both instances look up the same function on User.prototype.",
    ),
    "Inheritance, super and private fields": practice(
      "Override a method while reusing the parent implementation.",
      `class Account {
  #balance = 40;
  get total() { return this.#balance; }
}
class BonusAccount extends Account {
  get total() { return super.total + 5; }
}
console.log(new BonusAccount().total);`,
      "45. The base getter accesses its private field. The subclass calls that getter.",
    ),
    "Object entries and fromEntries": practice(
      "Transform values without mutating the source.",
      `const prices = { pen: 2, book: 10 };
const pairs = Object.entries(prices).map(([k, v]) => [k, v * 2]);
console.log(Object.fromEntries(pairs), prices);`,
      "entries extracts own enumerable string-keyed pairs. fromEntries rebuilds an object.",
    ),
    "JSON serialization pitfalls": practice(
      "Which values survive JSON serialization?",
      `const item = { a: undefined, b: NaN, c: [undefined], d: () => 1 };
console.log(JSON.stringify(item));`,
      "Undefined and function properties disappear. NaN and undefined array items become null.",
    ),
    "Proxy and Reflect": practice(
      "Provide a fallback for missing keys while preserving zero.",
      `const counts = new Proxy({ apples: 0 }, {
  get(target, key, receiver) {
    return Reflect.get(target, key, receiver) ?? -1;
  }
});
console.log(counts.apples, counts.pears);`,
      "0 and -1. The get trap intercepts reads.",
    ),
    "Generators and iterators": practice(
      "When does a generator stop?",
      `function* ids() { yield 1; yield 2; return 3; }
const it = ids();
console.log(it.next(), it.next(), it.next());
console.log([...ids()]);`,
      "The last next returns done: true. Spread collects yielded values only.",
    ),
  },
  "Promises and the event loop": {
    "Event loop: predict output": practice(
      "Order synchronous code, microtasks and timers.",
      `console.log("A");
const timer = new Promise(resolve => setTimeout(() => {
  console.log("B");
  resolve();
}, 0));
Promise.resolve().then(() => console.log("C"));
queueMicrotask(() => console.log("D"));
console.log("E");
await timer;`,
      "A E C D B. The current job finishes before queued microtasks and then the timer.",
    ),
    "Promise executor vs then": practice(
      "Is the executor asynchronous?",
      `console.log(1);
const p = new Promise(resolve => { console.log(2); resolve(4); });
const done = p.then(x => console.log(x));
console.log(3);
await done;`,
      "1 2 3 4. The executor runs synchronously. Reactions run as microtasks.",
    ),
    "Async function output order": practice(
      "Does awaiting a plain value pause a function?",
      `async function work() {
  console.log("start");
  await 0;
  console.log("resume");
}
const job = work();
console.log("caller");
await job;`,
      "start, caller, resume. await schedules the continuation even for a plain value.",
    ),
    "Promise chaining and recovery": practice(
      "What does catch return to the next then?",
      `const value = await Promise.resolve(3)
  .then(x => { throw Error("bad input"); })
  .catch(e => { console.log(e.message); return 5; })
  .finally(() => console.log("cleanup"))
  .then(x => x * 2);
console.log(value);`,
      "10. Returning a value recovers the chain. Normal finally completion preserves it.",
    ),
    "Promise.all vs allSettled": practice(
      "How do you retain results when one task rejects?",
      `const tasks = [Promise.resolve(7), Promise.reject("offline")];
try { await Promise.all(tasks); } catch (e) { console.log(e); }
console.log(await Promise.allSettled(tasks));`,
      "all rejects on the first rejection; allSettled reports each outcome in input order.",
    ),
    "Promise.race vs any": practice(
      "Which combinator ignores an early rejection?",
      `const jobs = [Promise.reject("failed"), Promise.resolve("ok")];
console.log(await Promise.race(jobs).catch(e => e));
console.log(await Promise.any(jobs));`,
      "race takes the first settlement; any waits for a fulfillment or rejects if all reject.",
    ),
    "Sequential vs concurrent work": practice(
      "When does each job start?",
      `async function job(id) {
  console.log("start", id);
  await Promise.resolve();
  console.log("end", id);
}
for (const id of [1, 2]) await job(id);
await Promise.all([3, 4].map(job));`,
      "Jobs 1 and 2 run sequentially. Jobs 3 and 4 both start before either ends.",
    ),
    "Async forEach trap": practice(
      "Does forEach wait for async callbacks?",
      `const result = [];
[1, 2].forEach(async x => { await 0; result.push(x); });
console.log(result.length);
const values = await Promise.all([1, 2].map(async x => x * 2));
console.log(values);`,
      "0 then [2, 4]. forEach discards callback promises. map returns them.",
    ),
    Debounce: practice(
      "Run only after a burst of calls ends.",
      `function debounce(fn, delay) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}
await new Promise(done => {
  const search = debounce(q => { console.log(q); done(); }, 30);
  search("j"); search("js"); search("javascript");
});`,
      "Only javascript prints. Each new call cancels the previous timer.",
    ),
    Throttle: practice(
      "Allow only the first call in a time window.",
      `function throttle(fn, wait) {
  let blocked = false;
  return function (...args) {
    if (blocked) return;
    blocked = true;
    setTimeout(() => { blocked = false; }, wait);
    fn.apply(this, args);
  };
}
const report = throttle(console.log, 20);
report(1); report(2);
await new Promise(r => setTimeout(r, 40));
report(3);`,
      "1 and 3. This leading-edge throttle drops calls while blocked.",
    ),
    "Retry a rejected operation": practice(
      "Retry a simulated task without making network calls.",
      `async function retry(fn, attempts) {
  for (let i = 1; i <= attempts; i++) {
    try { return await fn(); }
    catch (e) { if (i === attempts) throw e; }
  }
}
let tries = 0;
console.log(await retry(async () => {
  if (++tries < 3) throw Error("temporary");
  return "success on attempt " + tries;
}, 3));`,
      "Await inside try so rejected promises reach catch. Limit the number of attempts.",
    ),
  },
  "Interview coding challenges": {
    Palindrome: practice(
      "Ignore case and punctuation in an ASCII phrase.",
      `function palindrome(s) {
  const clean = s.toLowerCase().replace(/[^a-z0-9]/g, "");
  return clean === [...clean].reverse().join("");
}
console.log(palindrome("Never odd or even!"), palindrome("hello"));`,
      "true false. Normalize before comparing.",
    ),
    Anagrams: practice(
      "Do both words contain the same letters with the same counts?",
      `const key = s => [...s.toLowerCase()].sort().join("");
console.log(key("Listen") === key("silent"));
console.log(key("aab") === key("abb"));`,
      "true false. Sorting produces a common key but preserves duplicates.",
    ),
    "First non-repeating character": practice(
      "Find the first unique character in linear time.",
      `const text = "swiss";
const count = new Map();
for (const ch of text) count.set(ch, (count.get(ch) ?? 0) + 1);
console.log([...text].find(ch => count.get(ch) === 1));`,
      "w. Count first, then scan in original order.",
    ),
    "Two sum": practice(
      "Return indices of two different elements adding to a target.",
      `function twoSum(nums, target) {
  const seen = new Map();
  for (const [i, n] of nums.entries()) {
    if (seen.has(target - n)) return [seen.get(target - n), i];
    seen.set(n, i);
  }
  return [];
}
console.log(twoSum([2, 7, 11, 15], 9), twoSum([3, 3], 6));`,
      "Both give [0, 1]. Check the complement before inserting the current index.",
    ),
    "Flatten a nested array": practice(
      "Flatten a nested list without flat().",
      `function flatten(items, out = []) {
  for (const value of items) {
    if (Array.isArray(value)) flatten(value, out);
    else out.push(value);
  }
  return out;
}
console.log(flatten([1, [2, [], [3]], 4]));`,
      "[1, 2, 3, 4]. Recursion shares a single output array.",
    ),
    "Second largest distinct value": practice(
      "Find the runner-up without sorting.",
      `function second(nums) {
  let top, next;
  for (const x of nums) {
    if (top === undefined || x > top) [top, next] = [x, top];
    else if (x < top && (next === undefined || x > next)) next = x;
  }
  return next;
}
console.log(second([5, 5, 3, 4]), second([-2, -7]), second([1, 1]));`,
      "4, -7, undefined. Store only the two best distinct values.",
    ),
    "Move zeroes in place": practice(
      "Move zeroes to the end while preserving order.",
      `const nums = [0, 1, 0, 3, 12];
let write = 0;
for (const n of nums) if (n !== 0) nums[write++] = n;
nums.fill(0, write);
console.log(nums);`,
      "[1, 3, 12, 0, 0]. The write pointer never overtakes the reader.",
    ),
    "Merge sorted arrays": practice(
      "Merge two sorted arrays without sorting again.",
      `const a = [1, 4, 6], b = [2, 3, 7];
const out = [];
let i = 0, j = 0;
while (i < a.length && j < b.length) {
  out.push(a[i] <= b[j] ? a[i++] : b[j++]);
}
console.log(out.concat(a.slice(i), b.slice(j)));`,
      "Advance the pointer for the smaller value, then append the remaining tail.",
    ),
    "Balanced brackets": practice(
      "Use a stack to validate nested brackets.",
      `function valid(s) {
  const stack = [], pairs = { ")": "(", "]": "[", "}": "{" };
  for (const ch of s) {
    if ("([{".includes(ch)) stack.push(ch);
    else if (Object.hasOwn(pairs, ch) && stack.pop() !== pairs[ch]) return false;
  }
  return stack.length === 0;
}
console.log(valid("([])"), valid("([)]"));`,
      "true false. The most recent unmatched opener must close first.",
    ),
    "Sliding window: longest unique substring": practice(
      "Find the longest substring without repeated characters.",
      `function longest(text) {
  const last = new Map();
  let start = 0, best = 0;
  for (const [i, ch] of [...text].entries()) {
    if (last.has(ch)) start = Math.max(start, last.get(ch) + 1);
    last.set(ch, i);
    best = Math.max(best, i - start + 1);
  }
  return best;
}
console.log(longest("abcabcbb"), longest("abba"));`,
      "3 and 2. Never move the left edge backward.",
    ),
    "Maximum subarray sum": practice(
      "Find the best sum of a nonempty contiguous subarray.",
      `function maxSum([first, ...rest]) {
  let best = first, ending = first;
  for (const x of rest) {
    ending = Math.max(x, ending + x);
    best = Math.max(best, ending);
  }
  return best;
}
console.log(maxSum([-2, 1, -3, 4, -1, 2, 1]), maxSum([-5, -2]));`,
      "6 and -2. At each step either extend the previous run or start over.",
    ),
    FizzBuzz: practice(
      "Print Fizz for multiples of 3, Buzz for 5 and both for 15.",
      `for (let i = 1; i <= 15; i++) {
  let label = "";
  if (i % 3 === 0) label += "Fizz";
  if (i % 5 === 0) label += "Buzz";
  console.log(label || i);
}`,
      "Independent checks let 15 produce FizzBuzz.",
    ),
    "Implement an event emitter": practice(
      "Subscribe, publish and unsubscribe a listener.",
      `function channel() {
  const handlers = new Set();
  return {
    on(fn) { handlers.add(fn); return () => handlers.delete(fn); },
    emit(value) { for (const fn of [...handlers]) fn(value); }
  };
}
const events = channel();
const off = events.on(x => console.log(x));
events.emit("hello");
off();
events.emit("ignored");`,
      "Only hello prints. The unsubscribe closure remembers the original listener.",
    ),
    "Implement Promise.all for arrays": practice(
      "Collect results in input order and reject on failure.",
      `function all(items) {
  return new Promise((resolve, reject) => {
    const results = [];
    let left = items.length;
    if (!left) return resolve([]);
    for (const [i, item] of items.entries()) {
      Promise.resolve(item).then(value => {
        results[i] = value;
        if (--left === 0) resolve(results);
      }, reject);
    }
  });
}
console.log(await all([Promise.resolve(1), 2]), await all([]));
console.log(await all([Promise.reject("failed")]).catch(e => e));`,
      "Store by index rather than completion order. Handle an empty array immediately.",
    ),
  },
};
export const examples: Record<string, string> = Object.assign(
  {},
  ...Object.values(groups),
);
