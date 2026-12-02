import { Injectable, inject } from '@angular/core';
import { normalizeSvg, sanitizeSvg } from '@gic-forge-kit/js-utils/svg';
import { GFK_BUILTIN_ICONS } from './builtin-icons';
import { GFK_ICON_FEATURES, GfkIconSet } from './icon-sets';

const BUILTIN_NS = 'gfk-builtin';

/**
 * Resolves icon names to sanitised SVG. Names: `home` (default set), `clarity:user`, `gfk:close` (internal alias).
 * Results are cached and concurrent requests are de-duplicated.
 */
@Injectable({ providedIn: 'root' })
export class GfkIconRegistry {
  private readonly sets = new Map<string, GfkIconSet>();
  private readonly aliases = new Map<string, string>();
  private readonly cache = new Map<string, Promise<string | null>>();
  private defaultNamespace = 'material';

  constructor() {
    this.addSet({ namespace: BUILTIN_NS, resolve: (n) => GFK_BUILTIN_ICONS[n] ?? null });
    for (const name of Object.keys(GFK_BUILTIN_ICONS)) this.aliases.set(`gfk:${name}`, `${BUILTIN_NS}:${name}`);
    for (const f of inject(GFK_ICON_FEATURES, { optional: true }) ?? []) {
      if (f.kind === 'set') this.addSet(f.set);
      else if (f.kind === 'aliases') this.addAliases(f.aliases);
      else this.defaultNamespace = f.namespace;
    }
  }

  addSet(set: GfkIconSet): void {
    this.sets.set(set.namespace, set);
    this.cache.clear();
  }

  addAliases(aliases: Record<string, string>): void {
    for (const [k, v] of Object.entries(aliases)) this.aliases.set(k, v);
    this.cache.clear();
  }

  setDefaultNamespace(namespace: string): void {
    this.defaultNamespace = namespace;
    this.cache.clear();
  }

  hasSet(namespace: string): boolean {
    return this.sets.has(namespace);
  }

  /** Splits `ns:name` after applying aliases. */
  parse(name: string): { namespace: string; name: string } {
    let target = name.trim();
    for (let i = 0; i < 5 && this.aliases.has(target); i++) target = this.aliases.get(target)!;
    const idx = target.indexOf(':');
    return idx > 0 ? { namespace: target.slice(0, idx), name: target.slice(idx + 1) } : { namespace: this.defaultNamespace, name: target };
  }

  /** SVG markup for `name`, or `null` when no set knows it. */
  get(name: string): Promise<string | null> {
    let hit = this.cache.get(name);
    if (!hit) {
      hit = this.load(name);
      this.cache.set(name, hit);
    }
    return hit;
  }

  private async load(name: string): Promise<string | null> {
    const { namespace, name: icon } = this.parse(name);
    let set = this.sets.get(namespace);
    // Unprefixed name and no default set registered: fall back to the built-in icons.
    if (!set && namespace === this.defaultNamespace) set = this.sets.get(BUILTIN_NS);
    if (!set) return null;
    const raw = await set.resolve(icon);
    if (!raw) {
      if (set.namespace !== BUILTIN_NS && GFK_BUILTIN_ICONS[icon]) return normalizeSvg(GFK_BUILTIN_ICONS[icon]!);
      return null;
    }
    const clean = sanitizeSvg(raw);
    return clean ? normalizeSvg(clean) : null;
  }
}
