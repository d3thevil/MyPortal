export const examples: Record<string, string> = {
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
