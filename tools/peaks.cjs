const { execFileSync } = require("child_process");
const files = ["river-flows-in-you", "davy-jones", "interstellar"];
console.log(
  JSON.stringify(
    files.map((name) => {
      const a = execFileSync("ffmpeg", [
        "-v",
        "error",
        "-i",
        name + ".m4a",
        "-f",
        "s16le",
        "-ac",
        "1",
        "-ar",
        "4000",
        "-",
      ]);
      const n = Math.floor(a.length / 160);
      return Array.from({ length: 80 }, (_, j) => {
        let sum = 0;
        for (let i = 0; i < n; i++) sum += a.readInt16LE((j * n + i) * 2) ** 2;
        return Math.max(2, Math.min(26, Math.round(Math.sqrt(sum / n) / 340)));
      });
    }),
  ),
);
