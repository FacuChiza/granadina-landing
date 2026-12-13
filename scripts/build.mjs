import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const html = readFileSync("src/index.html", "utf8");
const js = readFileSync("build/main.js", "utf8");
if (!html.includes("/*SCRIPT*/")) throw new Error("Falta el marcador /*SCRIPT*/ en src/index.html");
mkdirSync("dist", { recursive: true });
cpSync("public", "dist", { recursive: true });
writeFileSync("dist/index.html", html.replace("/*SCRIPT*/", () => js));
console.log(`dist/index.html listo (${Buffer.byteLength(readFileSync("dist/index.html"))} bytes)`);
