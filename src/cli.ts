#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { convertLegacy, LEGACY_FONTS, type LegacyFont } from "./legacy/convert.js";
import { normalize } from "./normalize.js";
import { transliterate } from "./translit/engine.js";
import { slugify, toSinglish } from "./translit/reverse.js";

const VERSION = "0.1.0";

const HELP = `singlish-kit ${VERSION}: Sinhala typing and legacy font conversion

Usage:
  singlish-kit translit [text...]          Singlish → Sinhala   (mama gedara yanawaa → මම ගෙදර යනවා)
  singlish-kit reverse [text...]           Sinhala → Singlish
  singlish-kit slug [text...]              Sinhala or any text → url-safe-slug
  singlish-kit normalize [text...]         Clean up Sinhala Unicode text
  singlish-kit convert --from <font> [file] Legacy font text → Unicode

When no text or file is given, input is read from stdin.

Options:
  --from <font>      Legacy font for "convert": ${LEGACY_FONTS.map((f) => f.id).join(", ")}
  -o, --output <file> Write the result to a file instead of stdout
  --repaya           Write r + consonant as repaya (translit)
  --readable         Simpler spelling without | separators (reverse)
  -h, --help         Show this help
  -v, --version      Show the version

Examples:
  singlish-kit translit "shrii lankaawa"
  echo "isxy," | singlish-kit convert --from fm-abhaya
  singlish-kit convert --from fm-abhaya old.txt -o new.txt
`;

function readStdin(): string {
  try {
    return readFileSync(0, "utf8");
  } catch {
    return "";
  }
}

function main(argv: string[]): number {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      from: { type: "string" },
      output: { type: "string", short: "o" },
      repaya: { type: "boolean" },
      readable: { type: "boolean" },
      help: { type: "boolean", short: "h" },
      version: { type: "boolean", short: "v" },
    },
  });
  if (values.version) {
    console.log(VERSION);
    return 0;
  }
  const [command, ...rest] = positionals;
  if (values.help || !command) {
    console.log(HELP);
    return command || values.help ? 0 : 1;
  }

  let input: string;
  let result: string;
  switch (command) {
    case "translit":
    case "reverse":
    case "slug":
    case "normalize": {
      input = rest.length > 0 ? rest.join(" ") : readStdin().replace(/\r?\n$/, "");
      if (command === "translit") result = transliterate(input, { repaya: values.repaya });
      else if (command === "reverse") {
        result = toSinglish(input, { mode: values.readable ? "readable" : "exact" });
      } else if (command === "slug") result = slugify(input);
      else result = normalize(input);
      break;
    }
    case "convert": {
      const font = values.from as LegacyFont | undefined;
      if (!font || !LEGACY_FONTS.some((f) => f.id === font)) {
        console.error(
          `singlish-kit: choose a font with --from (${LEGACY_FONTS.map((f) => f.id).join(", ")}).`,
        );
        return 2;
      }
      input = rest[0] ? readFileSync(rest[0], "utf8") : readStdin();
      result = convertLegacy(input, font);
      break;
    }
    default:
      console.error(`singlish-kit: unknown command "${command}". Run singlish-kit --help.`);
      return 2;
  }

  if (values.output) writeFileSync(values.output, result.endsWith("\n") ? result : `${result}\n`);
  else process.stdout.write(result.endsWith("\n") ? result : `${result}\n`);
  return 0;
}

try {
  process.exitCode = main(process.argv.slice(2));
} catch (err) {
  console.error(`singlish-kit: ${(err as Error).message}`);
  process.exitCode = 2;
}
