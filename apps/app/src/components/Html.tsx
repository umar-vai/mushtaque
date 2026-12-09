import { Image, Linking, View } from 'react-native';
import { router } from 'expo-router';
import { Fragment, type ReactNode } from 'react';
import { ChevronRight, Download, ExternalLink, Mail, MapPin, Phone } from './icons';
import { Tap } from './Motion';
import { fonts } from '@drmushtaque/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { API_BASE } from '@/lib/api';
import { T } from './T';

/**
 * Renders the sanitized HTML subset stored in D1 (p, h2–h4, ul/ol/li, strong/em, a, img, blockquote, hr, br, table)
 * with native components, so content looks identical on web and phone.
 */
type Node = string | { tag: string; attrs: Record<string, string>; children: Node[] };
const VOID = new Set(['br', 'img', 'hr']);
const BLOCK = new Set(['p', 'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'blockquote', 'figure', 'figcaption', 'table', 'thead', 'tbody', 'tr', 'td', 'th', 'hr', 'img']);

const decode = (s: string) => s
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&rarr;/g, '→').replace(/&larr;/g, '←').replace(/&mdash;/g, '—').replace(/&ndash;/g, '–').replace(/&hellip;/g, '…')
  .replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

const textOf = (nodes: Node[]): string => nodes.map(n => (typeof n === 'string' ? n : textOf(n.children))).join('');
/** Mostly Arabic letters: set in the Arabic font, right to left. */
const isArabic = (s: string) => (s.match(/[؀-ۿ]/g)?.length ?? 0) > (s.match(/[A-Za-zঀ-৿]/g)?.length ?? 0);

/** Old WordPress pages have text outside any tag where each line matters (verses, translations). */
function lines(run: Node[]): Node[][] {
  const out: Node[][] = [[]];
  for (const n of run) {
    if (typeof n !== 'string') { out[out.length - 1].push(n); continue; }
    n.split('\n').forEach((part, i) => { if (i) out.push([]); out[out.length - 1].push(part); });
  }
  // Indentation in the source is not meant to show.
  for (const l of out) {
    while (l.length && typeof l[0] === 'string' && !l[0].trim()) l.shift();
    if (typeof l[0] === 'string') l[0] = l[0].trimStart();
  }
  // "রিসেট" is a leftover button label of the old site's counter widget.
  return out.filter(l => textOf(l).trim() !== 'রিসেট');
}

function parse(html: string): Node[] {
  html = html.replace(/<![^>]*>/g, '');
  const root: Node = { tag: 'root', attrs: {}, children: [] };
  const stack = [root] as Exclude<Node, string>[];
  const re = /<(\/?)([a-z0-9]+)([^>]*)>|([^<]+)/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    const top = stack[stack.length - 1];
    if (m[4] !== undefined) { top.children.push(decode(m[4])); continue; }
    const tag = m[2].toLowerCase();
    if (m[1]) { // closing
      const i = stack.map(n => n.tag).lastIndexOf(tag);
      if (i > 0) stack.length = i;
      continue;
    }
    const attrs: Record<string, string> = {};
    for (const a of m[3].matchAll(/([a-z-]+)="([^"]*)"/gi)) attrs[a[1].toLowerCase()] = decode(a[2]);
    const node = { tag, attrs, children: [] as Node[] };
    top.children.push(node);
    if (!VOID.has(tag)) stack.push(node);
  }
  return root.children;
}

const resolve = (href: string) => (href.startsWith('/files/') ? `${API_BASE}${href}` : href);

function openLink(href: string) {
  if (/^https?:\/\/(www\.)?drmushtaque\.com\//i.test(href)) href = href.replace(/^https?:\/\/(www\.)?drmushtaque\.com/i, '');
  if (href.startsWith('/') && !href.startsWith('/files/')) router.push(href as never);
  else Linking.openURL(resolve(href));
}

/** A link that is the only thing in its paragraph / list item becomes a big tappable row (like the rows in "আরও"). */
function soleLink(nodes: Node[]): Exclude<Node, string> | null {
  const real = nodes.filter(n => typeof n !== 'string' || n.trim() !== '');
  const a = real.length === 1 ? real[0] : null;
  return a && typeof a !== 'string' && a.tag === 'a' && a.attrs.href ? a : null;
}

function linkIcon(href: string) {
  if (/^tel:/i.test(href)) return Phone;
  if (/^mailto:/i.test(href)) return Mail;
  if (/maps\.|goo\.gl\/maps/i.test(href)) return MapPin;
  if (/\.pdf($|\?)/i.test(href)) return Download;
  if (/^https?:/i.test(href) && !/^https?:\/\/(www\.)?drmushtaque\.com/i.test(href)) return ExternalLink;
  return ChevronRight;
}

export function Html({ html }: { html: string }) {
  const { c, fs, f } = useTheme();

  const linkRow = (key: string, a: Exclude<Node, string>) => {
    const href = a.attrs.href;
    const Icon = linkIcon(href);
    const label = textOf(a.children).replace(/\s+/g, ' ').trim();
    return (
      <Tap key={key} accessibilityRole="link" accessibilityLabel={label} onPress={() => openLink(href)}
        style={({ pressed }: { pressed: boolean }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingVertical: 10, paddingHorizontal: 16, marginBottom: 10, borderRadius: 10, borderWidth: 1, borderColor: c.line2, backgroundColor: pressed ? c.surface2 : c.surface })}>
        <View style={{ flex: 1 }}><T v="bodyMedium" tone="primary">{label}</T></View>
        <Icon color={c.primaryText} size={fs(1.2)} strokeWidth={1.75} />
      </Tap>
    );
  };

  const inline = (nodes: Node[], k = ''): ReactNode[] => nodes.map((n, i) => {
    const key = k + i;
    if (typeof n === 'string') return n.replace(/\s+/g, ' ');
    switch (n.tag) {
      case 'strong': case 'b': return <T key={key} v="bodyMedium" style={{ fontFamily: f.bodySemibold }}>{inline(n.children, key)}</T>;
      case 'em': case 'i': return <T key={key} style={{ fontStyle: 'italic' }}>{inline(n.children, key)}</T>;
      case 'br': return '\n';
      case 'a':
        // An anchor without a destination (the old site's tabs and buttons) must not look tappable.
        if (!n.attrs.href) return <Fragment key={key}>{inline(n.children, key)}</Fragment>;
        return <T key={key} v="bodyMedium" tone="primary" style={{ textDecorationLine: 'underline' }} accessibilityRole="link" onPress={() => openLink(n.attrs.href)}>{inline(n.children, key)}</T>;
      default: return <Fragment key={key}>{inline(n.children, key)}</Fragment>;
    }
  });

  const hasText = (nodes: Node[]): boolean => nodes.some(n => (typeof n === 'string' ? n.trim() !== '' : n.tag === 'img' || hasText(n.children)));

  const blocks = (nodes: Node[], k = '', listType?: 'ul' | 'ol'): ReactNode[] => {
    const out: ReactNode[] = [];
    let run: Node[] = [];
    let li = 0;
    const para = (key: string, children: Node[], gap = 12) => (isArabic(textOf(children))
      ? <T key={key} v="arabic" style={{ marginBottom: gap }}>{inline(children, key)}</T>
      : <T key={key} style={{ marginBottom: gap, lineHeight: Math.round(fs(1) * 1.75) }}>{inline(children, key)}</T>);
    const flush = () => {
      lines(run).forEach(line => {
        if (!hasText(line)) return;
        const a = soleLink(line);
        out.push(a ? linkRow(k + 'r' + out.length, a) : para(k + 'r' + out.length, line, 8));
      });
      run = [];
    };
    nodes.forEach((n, i) => {
      const key = k + i;
      if (typeof n === 'string' || !BLOCK.has(n.tag)) { run.push(n); return; }
      flush();
      switch (n.tag) {
        case 'p': case 'figcaption': {
          const a = n.tag === 'p' ? soleLink(n.children) : null;
          if (a) out.push(linkRow(key, a));
          else if (hasText(n.children)) out.push(para(key, n.children));
          break;
        }
        case 'h2': case 'h3': case 'h4':
          out.push(<T key={key} v={isArabic(textOf(n.children)) ? 'arabic' : n.tag === 'h4' ? 'cardTitle' : 'section'} accessibilityRole="header" style={{ marginTop: 16, marginBottom: 8 }}>{inline(n.children, key)}</T>);
          break;
        case 'ul': case 'ol':
          out.push(<View key={key} style={{ marginBottom: 12, gap: 6 }}>{blocks(n.children, key, n.tag)}</View>);
          break;
        case 'li': {
          li++;
          const a = soleLink(n.children);
          if (a) { out.push(linkRow(key, a)); break; }
          out.push(
            <View key={key} style={{ flexDirection: 'row', gap: 10 }}>
              <T tone="gold" style={{ minWidth: 20 }}>{listType === 'ol' ? `${li}.` : '◆'}</T>
              <View style={{ flex: 1 }}>{blocks(n.children, key)}</View>
            </View>,
          );
          break;
        }
        case 'blockquote':
          out.push(<View key={key} style={{ borderLeftWidth: 2, borderLeftColor: c.gold, paddingLeft: 14, marginBottom: 12 }}>{blocks(n.children, key)}</View>);
          break;
        case 'hr':
          out.push(<View key={key} style={{ height: 1, backgroundColor: c.gold, opacity: 0.6, marginVertical: 16 }} />);
          break;
        case 'img':
          if (n.attrs.src) out.push(<Image key={key} source={{ uri: resolve(n.attrs.src) }} accessibilityLabel={n.attrs.alt || undefined} style={{ width: '100%', aspectRatio: 4 / 3, borderRadius: 6, marginBottom: 12 }} resizeMode="contain" />);
          break;
        case 'tr':
          out.push(<View key={key} style={{ flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: c.line, paddingVertical: 6, gap: 8 }}>{n.children.map((cell, j) => typeof cell === 'string' ? null : <View key={j} style={{ flex: 1 }}>{blocks(cell.children, key + j)}</View>)}</View>);
          break;
        default:
          out.push(<View key={key}>{blocks(n.children, key, listType)}</View>);
      }
    });
    flush();
    return out;
  };

  return <View>{blocks(parse(html))}</View>;
}
