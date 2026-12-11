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
const { execFileSync } = require("child_process");

const ROOT = path.resolve(__dirname, "..", "..");
const INDEX_FILE = path.join(ROOT, "index.html");
const START = "<!-- AUTO-FILES-START -->";
const END = "<!-- AUTO-FILES-END -->";
// Files first committed within this many days keep the "New" badge.
const NEW_BADGE_DAYS = 3;
const NEW_BADGE = ` <span class="new-badge" title="Added in the last ${NEW_BADGE_DAYS} days">New</span>`;

const SUPPORTED_EXTENSIONS = new Set([
  ".pdf",
  ".html",
  ".doc",
  ".docx",
  ".ppt",
  ".pptx",
  ".txt",
  ".md",
  ".zip",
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
 * Class Lectures shows only the current semester's courses, named in
 * CLASS_LECTURE_FOLDERS. Every other course folder falls through to Archive,
 * and Competitive Programming moves to Books, so a newly created folder shows
 * up somewhere without editing this file. Lab Reports, Resource and Books
 * adopt every new subfolder.
 */
const CLASS_LECTURE_FOLDERS = [
  "Computer Graphics",
  "Computer Graphics Lab",
  "Machine Learning",
  "Machine Learning Lab",
  "VLSI Design",
  "VLSI Design Lab",
].map((name) => `CSE Class Notes/${name}`);

const CERT_EXTRAS = ["CSE Class Notes/Competitive Programming"];

// Course codes from Routine/CSE-20 Course List.docx.
const COURSE_CODES = {
  "Alogithm Analysis Design": "CSE2203",
  "Artificial Intelligence": "CSE4103",
  "Compiler Design": "CSE3103",
  "Computer Architecture": "CSE3202",
  "Computer Graphics": "CSE4203",
  "Computer Graphics Lab": "CSE4204",
  "Computer Networks": "CSE3203",
  "DataBase Management System": "CSE2205",
  "Data Communication": "CSE3107",
  "Data Structure": "CSE2103",
  "Digital Image Processing": "CSE4110",
  "Digital Logic Design": "CSE2105",
  "Digital System Design": "CSE4105",
  "Discrete Mathematics": "CSE1204",
  "Industrial Management": "IPE4102",
  "Java OOP": "CSE1205",
  "Machine Learning": "CSE4213",
  "Machine Learning Lab": "CSE4214",
  "Microprocessor": "CSE3105",
  "Operating System": "CSE3205",
  "Software Engineering": "CSE3101",
  SPL: "CSE1201",
  TOC: "CSE2207",
  "VLSI Design": "CSE4217",
  "VLSI Design Lab": "CSE4218",
};

function buildSections() {
  return [
    {
      id: "class-lectures",
      roots: ["CSE Class Notes"],
      allow: CLASS_LECTURE_FOLDERS,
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
      roots: ["Books", ...CERT_EXTRAS],
      // Competitive Programming stays one tile instead of listing its folders.
      rootAsFolder: CERT_EXTRAS,
    },
    {
      id: "hand-notes",
      roots: ["Internship", "Assignment"],
      // One tile for the whole folder instead of one per subfolder.
      rootAsFolder: true,
    },
    {
      id: "archive",
      roots: ["CSE Class Notes", "Presentation"],
      exclude: [
        "Presentation/template",
        ...CLASS_LECTURE_FOLDERS,
        ...CERT_EXTRAS,
      ],
    },
  ];
}

const ROOT_FOLDER_TITLES = {
  Books: "Additional Books",
  Presentation: "Presentation",
  "1. Cover": "Blank Cover Pages",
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

/** Display title of a folder tile, with its course code when known. */
function folderTitle(name) {
  if (COURSE_CODES[name]) return `${COURSE_CODES[name]} : ${name}`;
  return ROOT_FOLDER_TITLES[name] || name;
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

    const asFolder =
      section.rootAsFolder === true ||
      (Array.isArray(section.rootAsFolder) &&
        section.rootAsFolder.includes(root));

    if (asFolder) {
      const files = walkFiles(absoluteRoot, root, exclusions);
      if (files.length > 0) {
        folders.push({
          rel: root,
          title: folderTitle(path.posix.basename(root)),
          files,
        });
      }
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
      folders.push({ rel: relative, title: folderTitle(entry.name), files });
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
        title: folderTitle(path.posix.basename(root)),
        files: rootFiles,
        rootGroup: true,
      });
    }
  }

  const allowed = section.allow
    ? folders.filter((folder) => section.allow.includes(folder.rel))
    : folders;

  return allowed.sort((a, b) => naturalSort(a.rel, b.rel));
}

/**
 * Paths whose first commit is inside the badge window. One git call keeps the
 * scan fast; a shallow clone simply yields no dates, so nothing is badged.
 */
function recentlyAddedFiles(days) {
  const recent = new Set();
  const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
  let output;

  try {
    output = execFileSync(
      "git",
      ["log", "--diff-filter=A", "--format=@@%ct", "--name-only", "-z"],
      {
        cwd: ROOT,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
        maxBuffer: 64 * 1024 * 1024,
      },
    );
  } catch (error) {
    return recent;
  }

  let committedAt = null;
  for (const raw of output.split("\0")) {
    const entry = raw.replace(/^\n+/, "").trim();
    if (!entry) continue;

    if (entry.startsWith("@@")) {
      const seconds = Number(entry.slice(2));
      committedAt = Number.isFinite(seconds) ? seconds * 1000 : null;
    } else if (committedAt !== null && committedAt >= cutoff) {
      recent.add(entry);
    }
  }

  return recent;
}

let RECENT_FILES = new Set();

/** True while a file, and so its folder, counts as new. */
function isRecentFile(rel) {
  return RECENT_FILES.has(rel);
}

/** Sort key of an existing folder tile: its visible label. */
function folderSortKey(info) {
  // Drop a leading emoji and a course code before the folder name.
  const label = info.summary
    .replace(/^[^\p{L}\p{N}]+/u, "")
    .replace(/^[A-Z]{2,5}\s*\d{3,4}\s*[:\-\u2013\u2014]\s*/, "")
    .trim();
  if (label) return label;

  const bases = new Set(
    [...info.dirs].map((dir) => path.posix.basename(dir)).filter(Boolean),
  );
  return bases.size === 1 ? [...bases][0] : "";
}

/** True when nothing but whitespace sits between two tiles. */
function gapIsBlank(html, start, end) {
  return html.slice(start, end).trim() === "";
}

function tileKey(html, node) {
  const info = describeDetails(html, node, null);
  return info ? folderSortKey(info) : "";
}

/**
 * Rewrite one group of sibling folder tiles in alphabetical order. Returns
 * null when the group is already sorted or when something other than
 * whitespace sits between the tiles, which makes reordering unsafe.
 */
function sortTileGroup(html, nodes) {
  if (nodes.length < 2) return null;

  const items = nodes
    .map((node) => {
      const bounds = siblingBounds(html, node);
      return {
        start: bounds.start,
        end: bounds.end,
        key: tileKey(html, node),
      };
    })
    .sort((a, b) => a.start - b.start);

  for (let index = 1; index < items.length; index += 1) {
    if (!gapIsBlank(html, items[index - 1].end, items[index].start)) {
      return null;
    }
  }

  const sorted = [...items].sort(
    (a, b) => naturalSort(a.key, b.key) || a.start - b.start,
  );
  if (sorted.every((item, index) => item === items[index])) return null;

  const regionStart = items[0].start;
  const regionEnd = items[items.length - 1].end;
  const blocks = sorted.map((item) => html.slice(item.start, item.end));

  return {
    html:
      html.slice(0, regionStart) + blocks.join("\n") + html.slice(regionEnd),
  };
}

/** Sort every folder group, deepest groups first. */
function sortTiles(html) {
  for (let pass = 0; pass < 500; pass += 1) {
    const details = collectDetails(html);
    let result = null;

    for (const node of details) {
      result = sortTileGroup(html, node.children);
      if (result) break;
    }

    if (!result) {
      for (const section of buildSections()) {
        const range = sectionRange(html, section.id);
        if (!range) continue;

        const inSection = details.filter(
          (node) => node.start >= range.start && node.closeEnd <= range.end,
        );
        const topLevel = inSection.filter(
          (node) =>
            !inSection.some(
              (other) =>
                other !== node &&
                other.start < node.start &&
                other.closeEnd >= node.closeEnd,
            ),
        );

        result = sortTileGroup(html, topLevel);
        if (result) break;
      }
    }

    if (!result) return html;
    html = result.html;
  }

  return html;
}

/** Start of the last <li> element opened before `limit`, or -1. */
function lastListItemStart(html, limit) {
  const slice = html.slice(0, limit);
  const pattern = /<li\b/gi;
  let match;
  let last = -1;
  while ((match = pattern.exec(slice)) !== null) last = match.index;
  return last;
}

/**
 * Bounds of the tile element that owns a folder <details>, extended to its
 * wrapping <li> when the section lists tiles inside a <ul>.
 */
function siblingBounds(html, node) {
  const liOpen = lastListItemStart(html, node.start);
  const liClose = html.lastIndexOf("</li>", node.start);

  if (liOpen > liClose) {
    const closeEnd = html.indexOf("</li>", node.closeEnd);
    // A <li> only counts as this tile's wrapper when it holds nothing else.
    // A hand-written <li> can enclose several folder tiles, and treating it
    // as one tile would make sorting copy or drop the others.
    const onlyThisTile =
      closeEnd !== -1 &&
      /^<li\b[^>]*>\s*$/i.test(html.slice(liOpen, node.start)) &&
      html.slice(node.closeEnd, closeEnd).trim() === "";
    if (onlyThisTile) {
      return {
        start: liOpen,
        end: closeEnd + "</li>".length,
        wrap: "li",
      };
    }
  }

  return { start: node.start, end: node.closeEnd, wrap: null };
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
  const summary = summaryMatch
    ? stripTags(
        summaryMatch[1].replace(
          /<span\b[^>]*\bnew-badge\b[^>]*>[\s\S]*?<\/span>/gi,
          " ",
        ),
      )
    : "";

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
  // Archive files download straight away instead of opening a preview tab.
  const attributes =
    path.extname(file.name).toLowerCase() === ".zip"
      ? 'download=""'
      : 'target="_blank"';
  const badge = isRecentFile(file.rel) ? NEW_BADGE : "";
  return `${indent}<li><a href="${escapeHtml(file.href)}" ${attributes}>${escapeHtml(
    file.name,
  )}</a>${badge}</li>`;
}

function renderDetails(folder, indent, isNew) {
  const lines = [];
  lines.push(`${indent}<details>`);
  lines.push(
    `${indent}  <summary>${escapeHtml(folder.title)}${isNew ? NEW_BADGE : ""}</summary>`,
  );
  lines.push(`${indent}  <ol>`);
  for (const file of folder.files) {
    lines.push(renderFileLink(file, `${indent}    `));
  }
  lines.push(`${indent}  </ol>`);
  lines.push(`${indent}</details>`);
  return lines.join("\n");
}

// Any badge already written into the page markup.
const BADGE_PATTERN =
  /\s*<span\b[^>]*\bclass="[^"]*\bnew-badge\b[^"]*"[^>]*>[\s\S]*?<\/span\s*>/gi;

/** Ranges of every <ol> element in the document. */
function listRanges(html) {
  const ranges = [];
  const stack = [];
  const pattern = /<ol\b[^>]*>|<\/ol\s*>/gi;
  let match;

  while ((match = pattern.exec(html)) !== null) {
    if (match[0][1] !== "/") {
      stack.push(match.index);
    } else {
      const start = stack.pop();
      if (start !== undefined) {
        ranges.push({ start, end: pattern.lastIndex });
      }
    }
  }

  return ranges;
}

/**
 * Stamp every linked file whose first commit is inside the badge window, even
 * when its link was written by hand, and drop badges that have expired. A
 * folder summary keeps a badge while any of its own files is still new.
 */
function refreshFileBadges(html) {
  const cleaned = html.replace(BADGE_PATTERN, "");
  const lists = listRanges(cleaned);
  if (lists.length === 0) return cleaned;

  const details = collectDetails(cleaned);
  const detailsRanges = details.map((node) => ({
    start: node.start,
    end: node.closeEnd,
  }));

  const anchorPattern =
    /<a\b[^>]*?\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))[^>]*>[\s\S]*?<\/a\s*>/gi;
  const insertions = [];
  const recentAnchors = [];
  let anchorMatch;

  while ((anchorMatch = anchorPattern.exec(cleaned)) !== null) {
    const index = anchorMatch.index;
    const inList = lists.some(
      (range) => index >= range.start && index < range.end,
    );
    const inDetails = detailsRanges.some(
      (range) => index >= range.start && index < range.end,
    );
    if (!inList || !inDetails) continue;

    const rel = localPathFromHref(
      anchorMatch[1] ?? anchorMatch[2] ?? anchorMatch[3] ?? "",
    );
    if (!rel || !isRecentFile(rel)) continue;

    insertions.push(anchorPattern.lastIndex);
    recentAnchors.push({ start: index, end: anchorPattern.lastIndex });
  }

  for (const node of details) {
    const childRanges = node.children.map((child) => ({
      start: child.start,
      end: child.closeEnd,
    }));
    const ownsRecentFile = recentAnchors.some(
      (anchor) =>
        anchor.start >= node.openEnd &&
        anchor.end <= node.end &&
        !childRanges.some(
          (range) => anchor.start >= range.start && anchor.end <= range.end,
        ),
    );
    if (!ownsRecentFile) continue;

    const summaryClose = cleaned.indexOf("</summary", node.openEnd);
    if (summaryClose === -1 || summaryClose > node.end) continue;
    insertions.push(summaryClose);
  }

  let result = cleaned;
  for (const pos of insertions.sort((a, b) => b - a)) {
    result = result.slice(0, pos) + NEW_BADGE + result.slice(pos);
  }

  return result;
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
  html = sortTiles(stale.html);
  RECENT_FILES = recentlyAddedFiles(NEW_BADGE_DAYS);

  const allDetails = collectDetails(html);
  const sections = buildSections();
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

    // Folder tiles the new folders are ordered against, in document order.
    const topLevel = sectionDetails.filter(
      (info) =>
        !sectionDetails.some(
          (other) =>
            other !== info &&
            other.node.start < info.node.start &&
            other.node.closeEnd >= info.node.closeEnd,
        ),
    );
    const siblings = topLevel
      .map((info) => ({
        key: folderSortKey(info),
        ...siblingBounds(html, info.node),
      }))
      .sort((a, b) => a.start - b.start);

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

        newFolders.push({
          ...folder,
          files: missing,
          isNew: folder.files.some((file) => isRecentFile(file.rel)),
        });
        addedFiles += missing.length;
        for (const file of missing) sectionLinked.add(file.rel);
      }
    }

    // Place every new folder at its alphabetical position among the section's
    // existing folder tiles instead of appending it at the end.
    for (const folder of newFolders) {
      const key = path.posix.basename(folder.rel);
      const next = siblings.find((sibling) => naturalSort(key, sibling.key) < 0);
      const anchor = next || siblings[siblings.length - 1];
      const pos = next ? next.start : anchor ? anchor.end : range.end;
      const wrap = anchor ? anchor.wrap : null;

      const details = renderDetails(
        folder,
        wrap === "li" ? "\t\t" : "\t",
        folder.isNew,
      );
      const body = wrap === "li" ? `<li>\n${details}\n</li>` : details;

      insertions.push({
        pos,
        key,
        text: [START, body, END, ""].join("\n"),
      });
    }

    addedFolders += newFolders.length;
  }

  // Apply from the bottom up so earlier offsets stay valid. Insertions that
  // share a position are applied in descending key order, which leaves the
  // final markup sorted ascending.
  insertions.sort((a, b) => {
    if (b.pos !== a.pos) return b.pos - a.pos;
    const keyA = a.key || "";
    const keyB = b.key || "";
    return naturalSort(keyB, keyA);
  });
  for (const insertion of insertions) {
    html =
      html.slice(0, insertion.pos) + insertion.text + html.slice(insertion.pos);
  }

  html = refreshFileBadges(html);

  fs.writeFileSync(INDEX_FILE, html, "utf8");
  console.log(
    `Indexed ${addedFiles} file(s) in ${addedFolders} new folder(s) across ${sections.length} section(s); removed ${stale.removed} stale link(s).`,
  );
}

run();
