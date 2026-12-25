import { execFileSync } from "node:child_process";
import { readFileSync, lstatSync } from "node:fs";
import { extname } from "node:path";
import { ranges } from "./ranges.mjs";

const config = JSON.parse(readFileSync(new URL("./testproof.json", import.meta.url), "utf8"));
function git(...args) {
  return execFileSync("git", args, { encoding: "utf8", maxBuffer: 16 * 1024 * 1024 });
}

async function main() {
  const base = process.env.TESTPROOF_BASE_REVISION || process.env.CHAINGUARD_BASE_REVISION;
  if (!base) throw new Error("Set TESTPROOF_BASE_REVISION to a Git revision for local runs.");
  const sha = git("rev-parse", "--verify", "--end-of-options", base + "^{commit}").trim();
  const diff = ["--literal-pathspecs", "diff", "--no-renames", "--no-ext-diff", "--no-textconv"];
  const files = git(...diff, "--name-only", "-z", sha, "HEAD", "--", ...config.directories);
  const mutate = [];
  for (const file of files.split("\0").filter(Boolean)) {
    if (!config.extensions.includes(extname(file))) continue;
    if (!/^[\w./ -]+$/.test(file)) throw new Error("Unsupported mutation path " + file);
    const patch = git(...diff, "--unified=0", sha, "HEAD", "--", file);
    if (/^deleted file mode/m.test(patch)) throw new Error("Review deleted source file " + file);
    if (!lstatSync(file).isFile()) throw new Error("Expected a regular file " + file);
    const source = readFileSync(file, "utf8");
    if (!source.trim()) throw new Error("Review empty source file " + file);
    mutate.push(...ranges(file, source, patch));
  }
  if (!mutate.length) {
    console.log("TestProof skipped. No eligible source lines changed.");
    return;
  }
  console.log("Selected ranges", mutate);
  const { Stryker } = await import("@stryker-mutator/core");
  await new Stryker({
    mutate, concurrency: config.concurrency, testRunner: "command",
    commandRunner: { command: config.testCommand }, coverageAnalysis: "off",
    reporters: ["clear-text"], thresholds: { high: 100, low: 100, break: 100 }
  }).runMutationTest();
  if (!process.exitCode) console.log("TestProof finished. See the mutation report for results.");
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
