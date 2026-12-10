#!/usr/bin/env node
/**
 * Auto-index study files into index.html.
 *
 * The page already renders folder tiles from the static
 * <details><summary>...</summary><ol><li><a>...</a></li></ol></details> markup
 * inside every section.info-card. This script keeps that architecture, appends
 * files that are not linked yet, and removes hand-written local links whose
 * files no longer exist. Labels and external links are never rewritten.
 *
 * Run from the repository root:
 *   node .github/scripts/update-files.js
 */

"use strict";

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..", "..");
const INDEX_FILE = path.join(ROOT, "index.html");
const START = "<!-- AUTO-FILES-START -->";
const END = "<!-- AUTO-FILES-END -->";

const SUPPORTED_EXTENSIONS = new Set([
  ".pdf",
  ".html",
  ".doc",
  ".docx",
  ".ppt",
  ".pptx",
  ".txt",
  ".md",
]);

const IGNORED_NAMES = new Set([
  ".git",
  ".github",
  ".agents",
  ".claude",
  ".freebuff",
  "node_modules",
  "__pycache__",
  ".ipynb_checkpoints",
  "venv",
  ".venv",
  ".DS_Store",
  "Thumbs.db",
]);

/**
 * Each section maps to the folders whose files belong in it.
 * Immediate subfolders become folder tiles; files are collected recursively.
 *
 * Class Lectures owns every folder inside `CSE Class Notes` that the Archive
 * section does not already document, so a newly created course folder shows up
 * there without touching this file. Archive only keeps tracking the folders it
 * already lists. Lab Reports, Resource and Books adopt every new subfolder.
 */
function buildSections(html) {
  const archived = archiveCoveredDirs(html);

  return [
    {
      id: "class-lectures",
      roots: ["CSE Class Notes"],
      exclude: [...archived],
    },
    {
      id: "lab-reports",
      roots: ["Lab Reports"],
    },
    {
      id: "resource",
      roots: ["Resource"],
    },
    {
      id: "books",
      roots: ["Books"],
    },
    {
      id: "archive",
      roots: ["CSE Class Notes", "Presentation"],
      exclude: ["Presentation/template"],
      folderFilter: (folder) =>
        folder.rootGroup ||
        archived.has(folder.rel) ||
        folder.rel.startsWith("Presentation/"),
    },
  ];
}

const ROOT_FOLDER_TITLES = {
  Books: "Additional Books",
  Presentation: "Presentation",
};

// Folders whose hand-written summary uses a different name than the directory.
const FOLDER_ALIASES = {
  "Lab Reports/1. Cover": "Blank Cover Pages",
};

const collator = new Intl.Collator("en", {
  numeric: true,
  sensitivity: "base",
});

function naturalSort(a, b) {
  return collator.compare(a, b);
}

function isSupportedFile(name) {
  return SUPPORTED_EXTENSIONS.has(path.extname(name).toLowerCase());
}

function isIgnored(name) {
  return name.startsWith(".") || IGNORED_NAMES.has(name);
}

function toPosix(value) {
  return value.split(path.sep).join("/");
}

function encodePath(relativePath) {
  return relativePath
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function decodeEntities(value) {
  return String(value)
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#0*39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&nbsp;/gi, " ");
}

function normalizePath(value) {
  return String(value)
    .replace(/\\/g, "/")
    .replace(/\/+/g, "/")
    .replace(/^\.\//, "")
    .replace(/\/$/, "");
}

function isExcluded(relativePath, exclusions) {
  return exclusions.some(
    (excluded) =>
      relativePath === excluded || relativePath.startsWith(`${excluded}/`),
  );
}

/** Recursively collect supported files below an absolute directory. */
function walkFiles(absoluteDir, relativeDir, exclusions) {
  let entries;
  try {
    entries = fs.readdirSync(absoluteDir, { withFileTypes: true });
  } catch (error) {
    return [];
  }

  const files = [];
  const sorted = entries
    .filter((entry) => !isIgnored(entry.name))
    .sort((a, b) => naturalSort(a.name, b.name));

  for (const entry of sorted) {
    const childRel = `${relativeDir}/${entry.name}`;
    if (isExcluded(childRel, exclusions)) continue;

    const childAbs = path.join(absoluteDir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walkFiles(childAbs, childRel, exclusions));
    } else if (entry.isFile() && isSupportedFile(entry.name)) {
      files.push({
        rel: childRel,
        name: entry.name,
        href: encodePath(childRel),
      });
    }
  }

  return files.sort((a, b) => naturalSort(a.rel, b.rel));
}

/** Build one logical folder per immediate subfolder of every root. */
function collectSectionFolders(section) {
  const exclusions = section.exclude || [];
  const folders = [];

  for (const root of section.roots) {
    const absoluteRoot = path.join(ROOT, root);
    let entries;
    try {
      entries = fs.readdirSync(absoluteRoot, { withFileTypes: true });
    } catch (error) {
      continue;
    }

    const sorted = entries
      .filter((entry) => !isIgnored(entry.name))
      .sort((a, b) => naturalSort(a.name, b.name));

    for (const entry of sorted) {
      const relative = `${root}/${entry.name}`;
      if (isExcluded(relative, exclusions)) continue;
      if (!entry.isDirectory()) continue;

      const files = walkFiles(
        path.join(absoluteRoot, entry.name),
        relative,
        exclusions,
      );
      if (files.length === 0) continue;
      folders.push({ rel: relative, title: entry.name, files });
    }

    const rootFiles = sorted
      .filter((entry) => entry.isFile() && isSupportedFile(entry.name))
      .map((entry) => ({
        rel: `${root}/${entry.name}`,
        name: entry.name,
        href: encodePath(`${root}/${entry.name}`),
      }))
      .filter((file) => !isExcluded(file.rel, exclusions))
      .sort((a, b) => naturalSort(a.rel, b.rel));

    if (rootFiles.length > 0) {
      folders.push({
        rel: root,
        title: ROOT_FOLDER_TITLES[root] || path.posix.basename(root),
        files: rootFiles,
        rootGroup: true,
      });
    }
  }

  return folders.sort((a, b) => naturalSort(a.rel, b.rel));
}

/** Local CSE Class Notes folders that the Archive section already links. */
function archiveCoveredDirs(html) {
  const range = sectionRange(html, "archive");
  if (!range) return new Set();

  const sectionHtml = html.slice(range.start, range.end);
  const dirs = new Set();
  const anchorPattern =
    /<a\b[^>]*?\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi;
  let match;

  while ((match = anchorPattern.exec(sectionHtml)) !== null) {
    const rel = localPathFromHref(match[1] ?? match[2] ?? match[3] ?? "");
    if (!rel) continue;

    const parts = rel.split("/");
    if (parts.length >= 2 && parts[0] === "CSE Class Notes") {
      dirs.add(`${parts[0]}/${parts[1]}`);
    }
  }

  return dirs;
}

function sectionRange(html, id) {
  const pattern = new RegExp(
    `<section\\b[^>]*\\bid\\s*=\\s*["']${id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}["'][^>]*>`,
    "i",
  );
  const match = pattern.exec(html);
  if (!match) return null;

  const end = html.indexOf("</section>", match.index);
  if (end === -1) return null;

  return { start: match.index, end };
}

function collectDetails(html) {
  const nodes = [];
  const stack = [];
  const pattern = /<details\b[^>]*>|<\/details\s*>/gi;
  let match;

  while ((match = pattern.exec(html)) !== null) {
    const isClosing = match[0][1] === "/";

    if (!isClosing) {
      const node = {
        start: match.index,
        openEnd: pattern.lastIndex,
        end: -1,
        closeEnd: -1,
        children: [],
      };
      if (stack.length > 0) stack[stack.length - 1].children.push(node);
      stack.push(node);
      nodes.push(node);
    } else {
      const node = stack.pop();
      if (node) {
        node.end = match.index;
        node.closeEnd = pattern.lastIndex;
      }
    }
  }

  return nodes;
}

function stripTags(value) {
  return decodeEntities(String(value).replace(/<[^>]*>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeTitle(value) {
  return stripTags(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");
}

function localPathFromHref(rawHref) {
  const href = decodeEntities(rawHref).trim();
  if (!href) return "";
  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(href)) return "";

  let cleaned = href.split("#")[0].split("?")[0];
  try {
    cleaned = decodeURIComponent(cleaned);
  } catch (error) {
    /* keep the raw path when it cannot be decoded */
  }

  cleaned = normalizePath(cleaned);
  if (!cleaned || cleaned === "." || cleaned.startsWith("../")) return "";
  return cleaned;
}

function fileExists(relativePath) {
  const cleaned = normalizePath(relativePath).replace(/^\/+/, "");
  if (!cleaned) return false;
  const absolute = path.resolve(ROOT, cleaned);
  if (absolute !== ROOT && !absolute.startsWith(`${ROOT}${path.sep}`))
    return false;
  return fs.existsSync(absolute) && fs.statSync(absolute).isFile();
}

/**
 * Remove hand-written list items that point only at local files which no
 * longer exist. Auto-generated items are removed earlier with their markers.
 */
function removeStaleLinks(html) {
  const details = collectDetails(html);
  if (details.length === 0) return { html, removed: 0 };

  const ranges = details.map((node) => ({
    start: node.start,
    end: node.closeEnd,
  }));
  const listItemPattern = /<li\b[^>]*>[\s\S]*?<\/li\s*>/gi;
  const removals = [];
  let match;

  while ((match = listItemPattern.exec(html)) !== null) {
    const insideDetails = ranges.some(
      (range) => match.index >= range.start && match.index < range.end,
    );
    if (!insideDetails) continue;

    const body = match[0];
    if (/<details\b/i.test(body)) continue;

    const anchors = [
      ...body.matchAll(
        /<a\b[^>]*?\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi,
      ),
    ];
    const locals = anchors
      .map((anchor) =>
        localPathFromHref(anchor[1] ?? anchor[2] ?? anchor[3] ?? ""),
      )
      .filter(Boolean);
    if (locals.length === 0) continue;

    const hasExternalLink = anchors.some((anchor) => {
      const href = decodeEntities(
        anchor[1] ?? anchor[2] ?? anchor[3] ?? "",
      ).trim();
      return /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(href);
    });
    if (hasExternalLink) continue;

    if (locals.every((relativePath) => !fileExists(relativePath))) {
      removals.push({
        start: match.index,
        end: listItemPattern.lastIndex,
        text: "",
      });
    }
  }

  if (removals.length === 0) return { html, removed: 0 };

  removals.sort((a, b) => b.start - a.start);
  let cleaned = html;
  let removed = 0;
  let lastStart = Infinity;
  for (const removal of removals) {
    if (removal.end > lastStart) continue;
    cleaned =
      cleaned.slice(0, removal.start) +
      removal.text +
      cleaned.slice(removal.end);
    lastStart = removal.start;
    removed += 1;
  }

  return { html: cleaned, removed };
}

function describeDetails(html, node, section) {
  const innerStart = node.openEnd;
  const innerEnd = node.end;
  if (innerEnd <= innerStart) return null;

  const inner = html.slice(innerStart, innerEnd);
  const childRanges = node.children
    .map((child) => ({
      start: child.start - innerStart,
      end: child.closeEnd - innerStart,
    }))
    .sort((a, b) => a.start - b.start);

  // Blank out nested details so only this folder's own links are considered.
  let masked = "";
  let cursor = 0;
  for (const range of childRanges) {
    masked += inner.slice(cursor, range.start);
    masked += " ".repeat(Math.max(0, range.end - range.start));
    cursor = range.end;
  }
  masked += inner.slice(cursor);

  const summaryMatch = /<summary\b[^>]*>([\s\S]*?)<\/summary>/i.exec(inner);
  const summary = summaryMatch ? stripTags(summaryMatch[1]) : "";

  const anchors = [];
  const anchorPattern =
    /<a\b[^>]*?\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi;
  let anchorMatch;
  while ((anchorMatch = anchorPattern.exec(masked)) !== null) {
    const rawHref = anchorMatch[1] ?? anchorMatch[2] ?? anchorMatch[3] ?? "";
    const rel = localPathFromHref(rawHref);
    if (rel) anchors.push(rel);
  }

  // Find this details' own <ol> and the position of its closing tag.
  let olClose = -1;
  const tagPattern = /<ol\b[^>]*>|<\/ol\s*>/gi;
  let depth = 0;
  let tagMatch;
  while ((tagMatch = tagPattern.exec(masked)) !== null) {
    if (tagMatch[0][1] !== "/") {
      depth += 1;
    } else if (depth > 0) {
      depth -= 1;
      if (depth === 0) {
        olClose = innerStart + tagMatch.index;
        break;
      }
    }
  }

  const dirs = new Set(
    anchors
      .map((rel) => path.posix.dirname(rel))
      .filter((dir) => dir && dir !== "."),
  );

  return {
    node,
    section,
    summary,
    summaryKey: normalizeTitle(summary),
    anchors: new Set(anchors),
    dirs,
    olClose,
  };
}

function scoreMatch(info, folder) {
  const rel = normalizePath(folder.rel);
  let score = 0;

  for (const dir of info.dirs) {
    if (dir === rel) {
      score = Math.max(score, 100);
    } else if (!folder.rootGroup && dir.startsWith(`${rel}/`)) {
      // A lab/report folder owns the files in its Lab-01, Lab-02, ... subfolders.
      score = Math.max(score, 100);
    }
  }

  if (folder.rootGroup) return score;

  const aliasKey = FOLDER_ALIASES[rel]
    ? normalizeTitle(FOLDER_ALIASES[rel])
    : "";
  if (aliasKey && info.summaryKey === aliasKey) score = Math.max(score, 80);

  const folderKey = normalizeTitle(path.posix.basename(rel));
  if (folderKey && info.summaryKey) {
    if (info.summaryKey === folderKey) score = Math.max(score, 40);
    else if (
      folderKey.length > 3 &&
      (info.summaryKey.includes(folderKey) ||
        folderKey.includes(info.summaryKey))
    ) {
      score = Math.max(score, 20);
    }
  }

  return score;
}

function renderFileLink(file, indent) {
  return `${indent}<li><a href="${escapeHtml(file.href)}" target="_blank">${escapeHtml(
    file.name,
  )}</a></li>`;
}

function renderDetails(folder, indent) {
  const lines = [];
  lines.push(`${indent}<details>`);
  lines.push(`${indent}  <summary>${escapeHtml(folder.title)}</summary>`);
  lines.push(`${indent}  <ol>`);
  for (const file of folder.files) {
    lines.push(renderFileLink(file, `${indent}    `));
  }
  lines.push(`${indent}  </ol>`);
  lines.push(`${indent}</details>`);
  return lines.join("\n");
}

function run() {
  if (!fs.existsSync(INDEX_FILE)) {
    console.error(`index.html not found at ${INDEX_FILE}`);
    process.exit(1);
  }

  let html = fs.readFileSync(INDEX_FILE, "utf8");

  // Remove everything generated by a previous run, including its markers.
  const markerPattern = new RegExp(
    `[ \\t]*${START.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}[\\s\\S]*?${END.replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&",
    )}[ \\t]*\\r?\\n?`,
    "g",
  );
  html = html.replace(markerPattern, "");

  const stale = removeStaleLinks(html);
  html = stale.html;

  const allDetails = collectDetails(html);
  const sections = buildSections(html);
  const insertions = [];
  let addedFiles = 0;
  let addedFolders = 0;

  for (const section of sections) {
    const range = sectionRange(html, section.id);
    if (!range) {
      console.warn(`Section #${section.id} not found, skipping.`);
      continue;
    }

    const sectionDetails = allDetails
      .filter((node) => node.start >= range.start && node.closeEnd <= range.end)
      .map((node) => describeDetails(html, node, section.id))
      .filter(Boolean);

    const sectionLinked = new Set();
    for (const info of sectionDetails) {
      for (const rel of info.anchors) sectionLinked.add(rel);
    }

    const folders = collectSectionFolders(section).filter(
      (folder) => !section.folderFilter || section.folderFilter(folder),
    );
    const newFolders = [];

    for (const folder of folders) {
      const candidates = sectionDetails
        .map((info) => ({ info, score: scoreMatch(info, folder) }))
        .filter(
          (candidate) => candidate.score > 0 && candidate.info.olClose !== -1,
        )
        .sort(
          (a, b) => b.score - a.score || a.info.node.start - b.info.node.start,
        );

      const match = candidates[0] ? candidates[0].info : null;

      if (match) {
        const missing = folder.files.filter(
          (file) => !match.anchors.has(file.rel),
        );
        if (missing.length === 0) continue;

        const block = [
          START,
          ...missing.map((file) => renderFileLink(file, "\t")),
          END,
          "",
        ].join("\n");

        insertions.push({ pos: match.olClose, text: block });
        addedFiles += missing.length;
        for (const file of missing) match.anchors.add(file.rel);
      } else {
        // No hand-written folder matches this directory. Only add files that
        // are not already linked anywhere else in this section.
        const missing = folder.files.filter(
          (file) => !sectionLinked.has(file.rel),
        );
        if (missing.length === 0) continue;

        newFolders.push({ ...folder, files: missing });
        addedFiles += missing.length;
        for (const file of missing) sectionLinked.add(file.rel);
      }
    }

    const sectionBlock = [
      START,
      ...newFolders.map((folder) => renderDetails(folder, "\t")),
      END,
      "",
    ].join("\n");

    insertions.push({ pos: range.end, text: sectionBlock });
    addedFolders += newFolders.length;
  }

  // Apply from the bottom up so earlier offsets stay valid.
  insertions.sort((a, b) => b.pos - a.pos);
  for (const insertion of insertions) {
    html =
      html.slice(0, insertion.pos) + insertion.text + html.slice(insertion.pos);
  }

  fs.writeFileSync(INDEX_FILE, html, "utf8");
  console.log(
    `Indexed ${addedFiles} file(s) in ${addedFolders} new folder(s) across ${sections.length} section(s); removed ${stale.removed} stale link(s).`,
  );
}

run();
