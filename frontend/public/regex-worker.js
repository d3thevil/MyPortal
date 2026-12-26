self.onmessage = ({ data: { pattern, flags, text } }) => {
  try {
    const regex = new RegExp(pattern, flags);
    const results = [];
    const matches = regex.global ? text.matchAll(regex) : [regex.exec(text)];
    for (const match of matches) {
      if (!match) break;
      if (results.length === 500) {
        results.push("Showing the first 500 matches.");
        break;
      }
      results.push(`Index ${match.index}: ${JSON.stringify(match[0])}`);
    }
    self.postMessage({ output: results.join("\n") || "No matches." });
  } catch (e) {
    self.postMessage({ error: e.message });
  }
};
