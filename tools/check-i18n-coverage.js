const fs = require("fs");
const vm = require("vm");

const textMap = JSON.parse(fs.readFileSync("locales/fr/ending-flow.json", "utf8"))["endingFlow.text"];
const replacements = Object.entries(textMap).sort(([left], [right]) => right.length - left.length);
const files = ["ending-choice.js", "linyuan-afterstory.js", "choice-summary.js", "truth-revelation.js"];
const literalPattern = /(?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)/gs;

for (const file of files) {
  const source = fs.readFileSync(file, "utf8");
  const uncovered = new Set();
  for (const literal of source.match(literalPattern) || []) {
    if (!/[\u4e00-\u9fff]/.test(literal)) continue;
    const unquoted = literal.slice(1, -1).replace(/\\n/g, "\n");
    let translated = typeof textMap[unquoted] === "string" ? textMap[unquoted] : literal;
    for (const [needle, replacement] of replacements) {
      if (needle.length >= 2) translated = translated.split(needle).join(replacement);
    }
    if (/[\u4e00-\u9fff]/.test(translated)) uncovered.add(literal.replace(/\n/g, " ").slice(0, 240));
  }
  console.log(`\n${file}: ${uncovered.size}`);
  for (const literal of uncovered) console.log(literal);
}

let mirrorFailures = 0;
for (const jsonFile of fs.readdirSync("locales/fr").filter((file) => file.endsWith(".json"))) {
  const basename = jsonFile.slice(0, -5);
  const mirrorFile = `locales/fr/${basename}.js`;
  if (!fs.existsSync(mirrorFile)) {
    console.error(`Missing local-file mirror: ${mirrorFile}`);
    mirrorFailures += 1;
    continue;
  }
  const context = { window: {} };
  vm.runInNewContext(fs.readFileSync(mirrorFile, "utf8"), context, { filename: mirrorFile });
  const canonical = JSON.parse(fs.readFileSync(`locales/fr/${jsonFile}`, "utf8"));
  if (JSON.stringify(context.window.EMPTY_CLASSES_FILE_TRANSLATIONS) !== JSON.stringify(canonical)) {
    console.error(`Mirror differs from JSON: ${mirrorFile}`);
    mirrorFailures += 1;
  }
}
console.log(`\nLocal-file mirrors: ${mirrorFailures === 0 ? "OK" : `${mirrorFailures} failure(s)`}`);
if (mirrorFailures) process.exitCode = 1;
