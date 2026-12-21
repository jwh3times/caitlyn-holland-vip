import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import manifest from "@/public/manifest.json";
import { metadata } from "@/app/layout";

// Import layout metadata without Next's build-time font transform.
vi.mock("next/font/google", () => ({
  Jost: () => ({ variable: "jost" }),
  Playball: () => ({ variable: "playball" }),
  Poppins: () => ({ variable: "poppins" }),
}));

// Vitest runs from the repo root.
const publicDir = join(process.cwd(), "public");

interface DeclaredIcon {
  source: string;
  url: string;
  sizes?: string;
  type?: string;
  purpose?: string;
}

function readPublic(url: string): Buffer {
  const file = join(publicDir, url);
  expect(existsSync(file), `${url} exists under public/`).toBe(true);
  return readFileSync(file);
}

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

/** Width, height and colour type from a PNG's IHDR chunk. */
function pngHeader(file: Buffer): { size: string; colorType: number } {
  expect(file.subarray(0, 8).equals(PNG_SIGNATURE)).toBe(true);
  expect(file.toString("ascii", 12, 16)).toBe("IHDR");
  return {
    size: `${file.readUInt32BE(16)}x${file.readUInt32BE(20)}`,
    colorType: file.readUInt8(25),
  };
}

/** The image sizes listed in an ICO file's directory. */
function icoSizes(file: Buffer): string[] {
  expect(file.readUInt16LE(0)).toBe(0);
  expect(file.readUInt16LE(2)).toBe(1);
  const count = file.readUInt16LE(4);
  return Array.from({ length: count }, (_, i) => {
    const entry = 6 + i * 16;
    // A 0 byte means 256px.
    const width = file.readUInt8(entry) || 256;
    const height = file.readUInt8(entry + 1) || 256;
    return `${width}x${height}`;
  });
}

function metadataIcons(): DeclaredIcon[] {
  const icons = metadata.icons;
  if (!icons || typeof icons !== "object" || Array.isArray(icons) || icons instanceof URL) {
    throw new Error("Metadata.icons must be an object with icon and apple entries");
  }
  const entries: DeclaredIcon[] = [];
  for (const [kind, value] of Object.entries(icons)) {
    for (const item of [value].flat()) {
      if (!item) continue;
      if (typeof item === "string" || item instanceof URL) {
        entries.push({ source: `metadata.${kind}`, url: String(item) });
      } else {
        entries.push({
          source: `metadata.${kind}`,
          url: String(item.url),
          sizes: item.sizes,
          type: item.type,
        });
      }
    }
  }
  return entries;
}

function manifestIcons(): DeclaredIcon[] {
  // A manifest icon with no purpose is "any" (W3C Web App Manifest).
  return manifest.icons.map((icon) => ({
    source: "manifest",
    url: icon.src,
    purpose: "any",
    ...icon,
  }));
}

const declared = [...metadataIcons(), ...manifestIcons()];

describe("site icons", () => {
  it.each(declared.map((icon) => [`${icon.source} ${icon.url}`, icon] as const))(
    "%s exists and matches its declared size",
    (_, icon) => {
      const file = readPublic(icon.url);
      const declaredSizes = icon.sizes?.split(/\s+/) ?? [];

      if (icon.url.endsWith(".png")) {
        expect(declaredSizes).toHaveLength(icon.source === "metadata.apple" ? 0 : 1);
        if (declaredSizes.length) expect(pngHeader(file).size).toBe(declaredSizes[0]);
      } else if (icon.url.endsWith(".ico")) {
        expect(declaredSizes.length).toBeGreaterThan(0);
        expect(icoSizes(file)).toEqual(expect.arrayContaining(declaredSizes));
      } else if (icon.url.endsWith(".svg")) {
        expect(icon.sizes ?? "any").toBe("any");
        expect(icon.type).toBe("image/svg+xml");
      } else {
        throw new Error(`Unexpected icon format: ${icon.url}`);
      }
    }
  );

  it("declares the favicon set the browsers and installers ask for", () => {
    const urls = declared.map((icon) => `${icon.source} ${icon.url}`);
    expect(urls).toEqual(
      expect.arrayContaining([
        "metadata.icon /favicon.ico",
        "metadata.icon /icon.svg",
        "metadata.apple /apple-touch-icon.png",
        "manifest /icon.svg",
      ])
    );
    const pngs = manifestIcons()
      .filter((icon) => icon.type === "image/png")
      .map((icon) => `${icon.sizes} ${icon.purpose}`);
    expect(pngs.sort()).toEqual(["192x192 any", "512x512 any", "512x512 maskable"]);
  });

  it("ships a favicon.ico holding 16px and 32px images", () => {
    expect(icoSizes(readPublic("/favicon.ico")).sort()).toEqual(["16x16", "32x32"]);
  });

  it("gives every manifest icon a single purpose", () => {
    for (const icon of manifestIcons()) {
      expect(icon.purpose?.split(/\s+/)).toHaveLength(1);
    }
  });

  it("keeps the apple-touch and maskable icons opaque", () => {
    const RGB = 2;
    expect(pngHeader(readPublic("/apple-touch-icon.png"))).toEqual({
      size: "180x180",
      colorType: RGB,
    });
    const maskable = manifestIcons().find((icon) => icon.purpose === "maskable");
    expect(maskable).toBeDefined();
    expect(pngHeader(readPublic(maskable!.url)).colorType).toBe(RGB);
  });

  it("draws the SVG mark from shapes alone, with no fonts", () => {
    const svg = readPublic("/icon.svg").toString("utf8");
    expect(svg).not.toMatch(/<text\b/);
    expect(svg).not.toMatch(/font-family/);
    expect(svg).not.toMatch(/href=["'](?!#)/);
  });
});
