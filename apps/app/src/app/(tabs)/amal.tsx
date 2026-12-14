import { useRef, useState } from 'react';
import { ScrollView, View, useWindowDimensions } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { CalendarCheck, Check, CheckCircle2, Minus, Plus, Quote, RotateCcw } from '@/components/icons';
import { cardShadow, desktopBreakpoint, radius } from '@drmushtaque/ui';
import { Atmosphere, Domes, GlobalHeader, PageHero, Pattern } from '@/components/Bento';
import { DuaHands, MosqueIcon, PrayerBeads } from '@/components/EditorialIcons';
import { useTheme } from '@/theme/ThemeProvider';
import { useAmal } from '@/lib/amal';
import { useSession } from '@/lib/session';
import { bn } from '@/lib/bn';
import { Screen } from '@/components/Screen';
import { PressLink } from '@/components/PressLink';
import { T } from '@/components/T';
import { Tap } from '@/components/Motion';
import { success, tick } from '@/lib/haptics';

export default function Amal() {
  const { c, fs, isDark, scale } = useTheme();
  const { width } = useWindowDimensions();
  const { section } = useLocalSearchParams<{ section?: string }>();
  const { items, doneCount, update, ready } = useAmal();
  const [activeId, setActiveId] = useState<string | null>(null);
  const scroller = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const counterTop = useRef(0);
  const initialJump = useRef(false);
  const signedIn = !!useSession().data?.user?.id;
  const current = items.find(item => item.id === activeId) ?? items[0];
  const edge = isDark ? c.line : c.surface;
  const progress = items.length ? doneCount / items.length : 0;
  const compact = width < 355 || scale >= 1.3;
  const count = () => {
    update(current.id, n => n + 1);
    if (current.count + 1 === current.target) success(); else tick();
  };
  const jumpToCounter = () => scroller.current?.scrollTo({ y: counterTop.current, animated: false });

  return (
    <Screen maxWidth={width >= desktopBreakpoint ? 790 : 710} header={<GlobalHeader />} scrollRef={scroller} contentStyle={{ gap: 8 }}>
      <PageHero title="আজকের আমল ও যিকির" subtitle="প্রতিদিনের গুরুত্বপূর্ণ আমল, যিকির ও ইবাদতের তালিকা" Icon={CalendarCheck} />

      <View accessible accessibilityLabel={`আজকের আমল: ${bn(items.length)}টির মধ্যে ${bn(doneCount)}টি সম্পন্ন`}
        style={[{ padding: 10, gap: 6, borderRadius: radius.lg, backgroundColor: c.hero, borderWidth: 1, borderColor: edge, overflow: 'hidden' }, cardShadow]}>
        <Atmosphere variant="hero" />
        <Domes color={c.onHero} height={59} />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 11 }}>
          <View style={{ width: 50, alignItems: 'center' }}><CheckCircle2 color={c.onHero} size={37} strokeWidth={2.4} /></View>
          <View style={{ flex: 1, gap: 1, paddingLeft: 11, borderLeftWidth: 1, borderLeftColor: c.onHero }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
              <T v="appTitle" style={{ color: c.onHero, flexShrink: 1 }}>আজকের আমল</T>
              <View style={{ backgroundColor: c.surface, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 1 }}>
                <T v="cardTitle" tone="primary">{bn(doneCount)}/{bn(items.length)}</T>
              </View>
            </View>
            <T v="label" style={{ color: c.onHero }}>আল্লাহর সন্তুষ্টির জন্য আজকের আমলগুলো সম্পন্ন করার চেষ্টা করুন।</T>
          </View>
        </View>
        <View style={{ alignSelf: 'center', width: '90%', borderRadius: radius.full, padding: 3, gap: 3, flexDirection: 'row', flexWrap: 'wrap', backgroundColor: c.sage, borderWidth: 1, borderColor: c.surface, overflow: 'hidden' }}>
          <View style={{ position: 'absolute', top: 1, left: 1, bottom: 1, width: `${progress * 100}%`, backgroundColor: c.primarySoft, borderRadius: radius.full }} />
          {items.map((item, index) => (
            <View key={item.id} style={{ flexGrow: 1, flexBasis: 16, alignItems: 'center', justifyContent: 'center', minHeight: 16 }}>
              <View style={{ width: 14, height: 14, borderRadius: 7, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: c.primary, backgroundColor: index < doneCount ? c.primary : 'transparent' }}>
                {index < doneCount ? <Check color={c.onPrimary} size={10} strokeWidth={3} /> : null}
              </View>
            </View>
          ))}
        </View>
      </View>

      <View accessibilityLabel="আজকের লিস্ট" style={{ gap: 5 }}>
        {items.map((item, index) => {
          const Icon = index === 0 ? PrayerBeads : /দর[ূু]দ/.test(item.title) ? MosqueIcon : /দোয়া|ইস্তিগফার/.test(item.title) ? DuaHands : CheckCircle2;
          return (
            <View key={item.id} style={[{ flexDirection: 'row', alignItems: 'stretch', borderRadius: radius.md, backgroundColor: c.sageSoft, borderWidth: 1, borderColor: edge, overflow: 'hidden', paddingRight: 5 }, cardShadow]}>
              <Atmosphere variant="sage" />
              <Tap accessibilityRole="button" accessibilityLabel={`${item.title} গণনা করুন`} aria-pressed={item.id === current.id}
                onPress={() => { setActiveId(item.id); jumpToCounter(); }}
                style={{ flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 6, paddingVertical: 3, minHeight: 49 }}>
                <View style={{ width: 49, alignItems: 'center', borderRightWidth: 1, borderRightColor: c.line2 }}>
                  <Icon color={c.primaryText} size={27} strokeWidth={2} />
                </View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <T v="cardTitle" style={{ fontSize: fs(1.04), lineHeight: fs(1.27) }}>{item.title}</T>
                  {item.meaning ? <T v="meta" tone="ink2" style={{ fontSize: fs(0.82), lineHeight: fs(1.08) }}>{item.meaning}</T> : null}
                </View>
              </Tap>
              <Tap accessibilityRole="checkbox" aria-checked={item.done} accessibilityLabel={`${item.title} সম্পন্ন`} disabled={!ready}
                onPress={() => update(item.id, n => n >= item.target ? 0 : item.target)}
                style={{ width: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' }}>
                <View style={{ width: 23, height: 23, borderRadius: 5, borderWidth: 2, borderColor: c.primaryText, backgroundColor: item.done ? c.primary : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                  {item.done ? <Check color={c.onPrimary} size={18} strokeWidth={2.7} /> : null}
                </View>
              </Tap>
            </View>
          );
        })}
      </View>

      <View testID="zikr-counter" onLayout={event => {
        counterTop.current = event.nativeEvent.layout.y;
        if (section === 'zikr' && !initialJump.current) {
          initialJump.current = true;
          jumpToCounter();
        }
      }} style={[{ flexDirection: compact ? 'column' : 'row', gap: 10, padding: 13, borderRadius: radius.lg, backgroundColor: c.hero, borderWidth: 1, borderColor: edge, overflow: 'hidden' }, cardShadow]}>
        <Atmosphere variant="hero" />
        <Domes color={c.onHero} height={58} />
        <View style={{ flex: 1, flexDirection: 'row', gap: 9, alignItems: 'center' }}>
          <View><PrayerBeads color={c.onHero} size={34} /></View>
          <View style={{ flex: 1, paddingLeft: 9, borderLeftWidth: 1, borderLeftColor: c.onHero }}>
            <T v="appTitle" style={{ color: c.onHero }}>যিকির</T>
            <T v="label" style={{ color: c.onHero }}>{current.title}</T>
            {current.arabic ? <T v="arabic" style={{ color: c.onHero, textAlign: 'left' }}>{current.arabic}</T> : null}
          </View>
        </View>
        <View style={{ minWidth: 140, justifyContent: 'center', gap: 5 }}>
          <View style={{ flexDirection: 'row', backgroundColor: c.surface, borderRadius: radius.md, alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 2 }}>
            <Tap accessibilityRole="button" accessibilityLabel="এক কমান" onPress={() => update(current.id, n => n - 1)} disabled={!ready} style={{ width: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' }}>
              <View style={{ backgroundColor: c.primarySoft, borderRadius: 18, padding: 5 }}><Minus color={c.primaryText} size={20} /></View>
            </Tap>
            <T v="display" style={{ fontSize: fs(1.35), lineHeight: fs(1.65) }}>{bn(String(current.count).padStart(3, '0'))}</T>
            <Tap accessibilityRole="button" accessibilityLabel={`গণনা করুন, এখন ${bn(current.count)}`} onPress={count} disabled={!ready} style={{ width: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' }}>
              <View style={{ backgroundColor: c.primarySoft, borderRadius: 18, padding: 5 }}><Plus color={c.primaryText} size={20} /></View>
            </Tap>
          </View>
          <T v="label" style={{ color: c.onHero, textAlign: 'center' }}>{bn(current.target)} বারের লক্ষ্য</T>
          <Tap accessibilityRole="button" onPress={() => update(current.id, () => 0)} disabled={!ready} style={{ alignSelf: 'center', justifyContent: 'center', minHeight: 48 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 3, borderRadius: radius.full, backgroundColor: c.primarySoft }}>
              <RotateCcw color={c.primaryText} size={16} /><T v="label" tone="primary">গণনা রিসেট</T>
            </View>
          </Tap>
        </View>
      </View>

      <PressLink href="/page/blog" style={[{ flexDirection: 'row', alignItems: 'center', gap: 11, minHeight: 72, padding: 13, borderRadius: radius.lg, backgroundColor: c.surface, borderWidth: 1, borderColor: edge, overflow: 'hidden' }, cardShadow]}>
        <Atmosphere variant="surface" /><Pattern corner="br" size={90} /><Domes color={c.primaryText} height={42} />
        <View><Quote color={c.primaryText} size={28} /></View>
        <View style={{ flex: 1, borderLeftWidth: 1, borderLeftColor: c.line2, paddingLeft: 11 }}>
          <T v="cardTitle">নসিহত</T>
          <T v="meta" tone="ink2">হযরতের লেখা নসিহত পড়ুন</T>
        </View>
      </PressLink>
      <T v="meta" tone="muted" style={{ textAlign: 'center' }} accessibilityLiveRegion="polite">{signedIn ? 'আপনার অ্যাকাউন্টে সেভ হচ্ছে · সব ডিভাইসে মিলবে' : 'এই ফোনে সেভ হচ্ছে · লগইন করলে সব ডিভাইসে মিলবে'}</T>
    </Screen>
  );
}
