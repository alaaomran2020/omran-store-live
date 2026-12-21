import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

/**
 * حارس روابط الـanchor الداخلية.
 *
 * اللينكات زي "/#branches" أو "/products#b2b" بتوصل لصفحة، ولو العنصر اللي
 * شايل الـid مش موجود فيها، الضغطة مش بتعمل أي حاجة والمستخدم بيفضل مكانه.
 *
 * الاختبار بيمشي على شجرة الاستيراد الحقيقية من client/src/main.tsx، ويجمع
 * الـids من الملفات اللي بتترندر فعلاً بس — عشان أي كومبوننت قديم مش مستورد
 * ما يتحسبش هدف صالح للينك.
 */

const here = path.dirname(fileURLToPath(import.meta.url));
const clientSrc = path.resolve(here, "..");
const repoRoot = path.resolve(clientSrc, "..", "..");

const ENTRY = path.join(clientSrc, "main.tsx");

function resolveImport(spec: string, fromFile: string): string | null {
  let base: string | null = null;
  if (spec.startsWith("@/")) base = path.join(clientSrc, spec.slice(2));
  else if (spec.startsWith("@shared/")) base = path.join(repoRoot, "shared", spec.slice(8));
  else if (spec.startsWith(".")) base = path.resolve(path.dirname(fromFile), spec);
  if (!base) return null;
  for (const candidate of [base, `${base}.tsx`, `${base}.ts`, path.join(base, "index.tsx"), path.join(base, "index.ts")]) {
    if (existsSync(candidate) && /\.(tsx?|html)$/.test(candidate)) return candidate;
  }
  return null;
}

function reachableFiles(): string[] {
  const seen = new Set<string>();
  const queue = [ENTRY];
  while (queue.length) {
    const file = queue.pop()!;
    if (seen.has(file)) continue;
    // لوحة الإدارة مش جزء من واجهة المتجر: الـids اللي فيها مش أهداف للينكات العامة.
    if (path.relative(clientSrc, file).startsWith(`admin${path.sep}`)) continue;
    seen.add(file);
    const source = readFileSync(file, "utf8");
    for (const match of source.matchAll(/from\s+"([^"]+)"/g)) {
      const resolved = resolveImport(match[1], file);
      if (resolved) queue.push(resolved);
    }
    for (const match of source.matchAll(/import\s+"([^"]+)"/g)) {
      const resolved = resolveImport(match[1], file);
      if (resolved) queue.push(resolved);
    }
    for (const match of source.matchAll(/import\(\s*"([^"]+)"\s*\)/g)) {
      const resolved = resolveImport(match[1], file);
      if (resolved) queue.push(resolved);
    }
  }
  return [...seen];
}

const files = reachableFiles();

function definedIds(): Set<string> {
  const ids = new Set<string>();
  for (const file of files) {
    const source = readFileSync(file, "utf8");
    for (const match of source.matchAll(/\bid="([^"{}]+)"/g)) ids.add(match[1]);
    for (const match of source.matchAll(/\bid=\{`([^`$]+)`\}/g)) ids.add(match[1]);
  }
  return ids;
}

type HashLink = { hash: string; href: string; file: string };

function hashLinks(): HashLink[] {
  const links: HashLink[] = [];
  for (const file of files) {
    const source = readFileSync(file, "utf8");
    for (const match of source.matchAll(/href="([^"{}]*#[A-Za-z][^"]*)"/g)) {
      const href = match[1];
      const hash = href.slice(href.indexOf("#") + 1);
      if (!hash) continue;
      links.push({ hash, href, file: path.relative(repoRoot, file) });
    }
  }
  return links;
}

describe("روابط الـanchor الداخلية", () => {
  it("شجرة الاستيراد بتوصل لملفات الواجهة", () => {
    expect(files.length).toBeGreaterThan(20);
    expect(files.map(file => path.basename(file))).toContain("BrandHeader.tsx");
    expect(files.map(file => path.basename(file))).toContain("SiteFooter.tsx");
  });

  it("كل لينك بـ# في المكوّنات المستخدمة له عنصر حقيقي بنفس الـid", () => {
    const ids = definedIds();
    const missing = hashLinks().filter(link => !ids.has(link.hash));
    expect(missing, `روابط بدون هدف: ${JSON.stringify(missing, null, 2)}`).toEqual([]);
  });

  it("لينكات الجملة والفروع في القائمة والفوتر موجودة بصيغتها الصحيحة", () => {
    const links = hashLinks();
    for (const href of ["/products#b2b", "/#branches"]) {
      expect(links.some(link => link.href === href), `مفيش لينك ${href}`).toBe(true);
    }
  });
});
