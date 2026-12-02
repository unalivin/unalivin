export const RESUME_FILES = [
   "common/header.tex",
   "variants/general/summary.tex",
   "variants/general/experience.tex",
   "variants/general/achievements.tex",
   "common/certifications.tex",
   "variants/general/projects.tex",
   "variants/general/oss.tex",
   "common/education.tex",
   "variants/general/skills.tex",
];

const PRIVATE_ICONS = new Set(["faPhone"]);

const UNICODE_DASHES = new RegExp(
   `[${String.fromCodePoint(0x2013, 0x2014)}]`,
   "g",
);

const commentStart = (line) => {
   let at = line.indexOf("%");
   while (at > 0 && line[at - 1] === "\\") at = line.indexOf("%", at + 1);
   return at;
};

const stripComments = (src) =>
   src
      .replaceAll("\r\n", "\n")
      .split("\n")
      .map((line) => {
         const at = commentStart(line);
         return at === -1 ? line : line.slice(0, at);
      })
      .join("\n");

const cleanText = (text) =>
   text
      .replaceAll(/\\([%&#_$])/g, "$1")
      .replaceAll("---", "-")
      .replaceAll("--", "-")
      .replaceAll(UNICODE_DASHES, "-")
      .replaceAll("``", '"')
      .replaceAll("''", '"')
      .replaceAll(String.raw`\ `, " ")
      .replaceAll(/\s+/g, " ");

const readGroup = (src, i) => {
   let depth = 0;
   for (let j = i; j < src.length; j++) {
      const ch = src[j];
      if (ch === "\\") {
         j++;
         continue;
      }
      if (ch === "{") depth++;
      else if (ch === "}") {
         depth--;
         if (depth === 0) return { body: src.slice(i + 1, j), end: j + 1 };
      }
   }
   throw new Error(`Unbalanced braces near: ${src.slice(i, i + 60)}`);
};

const skipSpace = (src, i) => {
   let pos = i;
   while (pos < src.length && /\s/.test(src[pos])) pos++;
   return pos;
};

const readArgs = (src, i, n) => {
   const args = [];
   let pos = i;
   for (let k = 0; k < n; k++) {
      pos = skipSpace(src, pos);
      if (src[pos] !== "{")
         throw new Error(`Expected { at ${src.slice(pos, pos + 40)}`);
      const { body, end } = readGroup(src, pos);
      args.push(body);
      pos = end;
   }
   return { args, end: pos };
};

const DROP_WITH_ARG = new Set(["vspace", "hspace"]);
const STYLE = { textbf: "b", textit: "i", texttt: "code" };

const pushText = (out, text) => {
   const clean = cleanText(text);
   if (!clean) return;
   const last = out.at(-1);
   if (typeof last === "string") out[out.length - 1] = last + clean;
   else out.push(clean);
};

const trimRun = (nodes) => {
   const out = [...nodes];
   if (typeof out[0] === "string") out[0] = out[0].trimStart();
   if (typeof out.at(-1) === "string")
      out[out.length - 1] = out.at(-1).trimEnd();
   return out.filter((node) => node !== "");
};

const emitCommand = (src, pos, name, out) => {
   if (name === "href") {
      const { args, end } = readArgs(src, pos, 2);
      out.push({ t: "a", href: args[0], c: parseInline(args[1]) });
      return end;
   }
   if (STYLE[name]) {
      const { args, end } = readArgs(src, pos, 1);
      out.push({ t: STYLE[name], c: parseInline(args[0]) });
      return end;
   }
   if (name.startsWith("fa")) {
      if (!PRIVATE_ICONS.has(name)) out.push({ t: "icon", name });
      return pos;
   }
   if (DROP_WITH_ARG.has(name)) return readArgs(src, pos, 1).end;
   if (name === "begin" || name === "end") {
      const { end } = readArgs(src, pos, 1);
      if (name === "end") return end;
      const options = /^\s*\[[^\]]*\]/.exec(src.slice(end));
      return options ? end + options[0].length : end;
   }
   const open = skipSpace(src, pos);
   if (src[open] !== "{") return open;
   const { body, end } = readGroup(src, open);
   out.push(...parseInline(body));
   return end;
};

const readCommand = (src, i, run) => {
   if (src[i + 1] === "\\") {
      run.flush();
      run.out.push({ t: "br" });
      return i + 2;
   }
   const match = /^\\([A-Za-z]+)\*?/.exec(src.slice(i));
   if (!match) {
      run.buf += src.slice(i, i + 2);
      return i + 2;
   }
   const name = match[1];
   const pos = i + match[0].length;
   if (name === "textasciitilde") {
      run.buf += "~";
      return pos;
   }
   run.flush();
   return emitCommand(src, pos, name, run.out);
};

export function parseInline(src) {
   const run = {
      out: [],
      buf: "",
      flush() {
         pushText(this.out, this.buf);
         this.buf = "";
      },
   };
   let i = 0;
   while (i < src.length) {
      const ch = src[i];
      if (ch === "\\") {
         i = readCommand(src, i, run);
      } else if (ch === "{" || ch === "}") {
         i++;
      } else if (ch === "$") {
         const close = src.indexOf("$", i + 1);
         i = close === -1 ? src.length : close + 1;
      } else {
         run.buf += ch === "~" ? " " : ch;
         i++;
      }
   }
   run.flush();
   return trimRun(run.out);
}

const splitRows = (nodes) => {
   const rows = [[]];
   for (const node of nodes) {
      if (node?.t === "br") rows.push([]);
      else rows.at(-1).push(node);
   }
   return rows.map(trimRun).filter((row) => row.length > 0);
};

const RESUME_EXP = String.raw`\resumeExp`;
const RESUME_EDU = String.raw`\resumeEdu`;
const LIST_START = String.raw`\resumeItemListStart`;
const LIST_END = String.raw`\resumeItemListEnd`;
const ACHIEVEMENT = String.raw`\resumeAchievement`;
const ENV_END = new Map([
   [String.raw`\begin{itemize}`, String.raw`\end{itemize}`],
   [String.raw`\begin{tabular*}`, String.raw`\end{tabular*}`],
]);

const NESTED_LIST = /\\(begin|end)\{itemize\}/g;

const depthAt = (src, i) => {
   let depth = 0;
   for (const m of src.slice(0, i).matchAll(NESTED_LIST)) {
      depth += m[1] === "begin" ? 1 : -1;
   }
   return depth;
};

const parseItems = (src) => {
   const items = [];
   const marks = [
      ...src.matchAll(/\\resumeAchievement|\\item(?:\[[^\]]*\])?/g),
   ];
   for (const [k, mark] of marks.entries()) {
      const start = mark.index + mark[0].length;
      const stop = k + 1 < marks.length ? marks[k + 1].index : src.length;
      if (mark[0] === ACHIEVEMENT) {
         const { args } = readArgs(src, start, 2);
         const aside = parseInline(args[1]);
         items.push({
            text: parseInline(args[0]),
            sub: [],
            ...(aside.length && { aside }),
         });
         continue;
      }
      const text = parseInline(src.slice(start, stop));
      if (!text.length) continue;
      if (items.length && depthAt(src, mark.index) > 0)
         items.at(-1).sub.push(text);
      else items.push({ text, sub: [] });
   }
   return items;
};

const between = (src, from, startTok, endTok) => {
   const start = src.indexOf(startTok, from);
   const end = src.indexOf(endTok, start + startTok.length);
   if (end === -1) throw new Error(`resume-tex: ${startTok} has no ${endTok}`);
   return {
      body: src.slice(start + startTok.length, end),
      end: end + endTok.length,
   };
};

const BLOCK_TOKENS =
   /\\resumeExp|\\resumeEdu|\\resumeItemListStart|\\begin\{itemize\}|\\begin\{tabular\*\}|\\small\s*\{/g;

const readEntry = (src, m, blocks) => {
   const { args, end } = readArgs(src, m.index + m[0].length, 4);
   const [title, subtitle, date, meta] = args.map(parseInline);
   blocks.push({ t: "entry", title, subtitle, date, meta, items: [] });
   return end;
};

const readItemList = (src, m, blocks) => {
   const { body, end } = between(src, m.index, m[0], LIST_END);
   const items = parseItems(body);
   const last = blocks.at(-1);
   if (
      last?.t === "entry" &&
      last.items.length === 0 &&
      !body.includes(ACHIEVEMENT)
   )
      last.items = items;
   else blocks.push({ t: "list", items });
   return end;
};

const readEnvironment = (src, m, blocks) => {
   const { body, end } = between(src, m.index, m[0], ENV_END.get(m[0]));
   const inner = body
      .replace(/^\s*\[[^\]]*\]/, "")
      .replace(/^\s*\{[^}]*\}(\[[^\]]*\])?\{[^}]*\}/, "")
      .replaceAll(/\\item\b/g, "");
   const rows = splitRows(parseInline(inner));
   if (rows.length) blocks.push({ t: "rows", rows });
   return end;
};

const readSmall = (src, m, blocks) => {
   const open = src.indexOf("{", m.index);
   const { body, end } = readGroup(src, open);
   blocks.push(...parseBlocks(body));
   return end;
};

const readBlock = (src, m, blocks) => {
   const tok = m[0];
   if (tok === RESUME_EXP || tok === RESUME_EDU)
      return readEntry(src, m, blocks);
   if (tok === LIST_START) return readItemList(src, m, blocks);
   if (ENV_END.has(tok)) return readEnvironment(src, m, blocks);
   return readSmall(src, m, blocks);
};

const parseBlocks = (src) => {
   const blocks = [];
   const leftover = (text) => {
      const c = parseInline(
         text.replaceAll(/\\resumeSubHeadingList(Start|End)/g, ""),
      );
      if (c.length) blocks.push({ t: "para", c });
   };
   const tokens = new RegExp(BLOCK_TOKENS.source, "g");
   let cursor = 0;
   for (let m = tokens.exec(src); m; m = tokens.exec(src)) {
      leftover(src.slice(cursor, m.index));
      cursor = readBlock(src, m, blocks);
      tokens.lastIndex = cursor;
   }
   leftover(src.slice(cursor));
   return blocks;
};

const plain = (nodes) =>
   nodes.map((n) => (typeof n === "string" ? n : plain(n.c ?? []))).join("");

const splitLinks = (nodes) => {
   const links = [[]];
   const add = (node) => links.at(-1).push(node);
   for (const node of nodes) {
      if (typeof node !== "string" || !node.includes("|")) {
         add(node);
         continue;
      }
      node.split("|").forEach((part, idx) => {
         if (idx > 0) links.push([]);
         if (part.trim()) add(part.trim());
      });
   }
   return links.filter((link) => link.length);
};

const parseHeader = (src) => {
   const centers = [
      ...src.matchAll(/\\begin\{center\}([\s\S]*?)\\end\{center\}/g),
   ].map((m) => m[1]);
   const [nameSrc = "", taglineSrc = "", linksSrc = ""] = centers;
   const tagline = plain(parseInline(taglineSrc))
      .split("|")
      .map((s) => s.trim())
      .filter(Boolean);
   const links = splitLinks(parseInline(linksSrc));
   return {
      name: plain(parseInline(nameSrc)).trim(),
      tagline,
      links: links.filter((link) => link.some((n) => n?.t === "a")),
   };
};

export function parseResume(files) {
   const header = parseHeader(stripComments(files["common/header.tex"] ?? ""));
   const sections = [];
   for (const path of RESUME_FILES.slice(1)) {
      const src = stripComments(files[path] ?? "");
      for (const part of src.split(/\\section\s*/).slice(1)) {
         const { body: titleSrc, end } = readGroup(part, part.indexOf("{"));
         sections.push({
            title: plain(parseInline(titleSrc)).trim(),
            blocks: parseBlocks(part.slice(end)),
         });
      }
   }
   return { header, sections };
}
