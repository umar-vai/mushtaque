import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, View, useWindowDimensions } from 'react-native';
import Svg, { Circle, G, Rect } from 'react-native-svg';
import { CalendarCheck, CheckCircle2, RotateCcw, Square, SquareCheck, Undo2 } from '@/components/icons';
import { cardShadow, desktopBreakpoint, radius } from '@drmushtaque/ui';
import { Atmosphere, Domes, GlobalHeader, PageHero, Pattern } from '@/components/Bento';
import { PrayerBeads } from '@/components/EditorialIcons';
import { useTheme } from '@/theme/ThemeProvider';
import { useAmal } from '@/lib/amal';
import { useSession } from '@/lib/session';
import { bn, bnDate } from '@/lib/bn';
import { Screen } from '@/components/Screen';
import { Button } from '@/components/Button';
import { SectionTitle } from '@/components/Ornament';
import { T } from '@/components/T';
import { Enter, Pop, Tap, Toggle } from '@/components/Motion';
import { success, tick } from '@/lib/haptics';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/** Ring progress glides to the new value (CSS transition on web, Animated on phones). */
function useGlide(target: number) {
  const v = useRef(new Animated.Value(target)).current;
  useEffect(() => {
    Animated.timing(v, { toValue: target, duration: 380, easing: Easing.bezier(0.2, 0.7, 0.2, 1), useNativeDriver: false }).start();
  }, [target, v]);
  return v;
}

function Ring({ value, target, size }: { value: number; target: number; size: number }) {
  const { c } = useTheme();
  const R = 118, L = 2 * Math.PI * R, p = Math.min(1, value / target);
  const offset = useGlide(L * (1 - p));
  return (
    <Svg width={size} height={size} viewBox="0 0 264 264">
      <Circle cx={132} cy={132} r={128} fill="none" stroke={c.gold} strokeWidth={1} />
      <Circle cx={132} cy={132} r={R} fill={c.surface} stroke={c.surface2} strokeWidth={8} />
      {Platform.OS === 'web' ? (
        <Circle cx={132} cy={132} r={R} fill="none" stroke={c.primary2} strokeWidth={8} strokeLinecap="round" strokeDasharray={`${L}`} strokeDashoffset={L * (1 - p)} transform="rotate(-90 132 132)"
          {...({ style: { transition: 'stroke-dashoffset 380ms cubic-bezier(0.2, 0.7, 0.2, 1)' } } as object)} />
      ) : (
        <AnimatedCircle cx={132} cy={132} r={R} fill="none" stroke={c.primary2} strokeWidth={8} strokeLinecap="round" strokeDasharray={`${L}`} strokeDashoffset={offset} transform="rotate(-90 132 132)" />
      )}
      <Circle cx={132} cy={132} r={104} fill="none" stroke={c.gold} strokeWidth={1} opacity={0.6} />
      <G transform="translate(124 6) scale(.67)">
        <Rect x={6} y={6} width={12} height={12} fill={c.bg} stroke={c.gold} strokeWidth={1.5} />
        <Rect x={6} y={6} width={12} height={12} fill={c.bg} stroke={c.gold} strokeWidth={1.5} transform="rotate(45 12 12)" />
      </G>
    </Svg>
  );
}

export default function Amal() {
  const { c, fs, isDark } = useTheme();
  const { width } = useWindowDimensions();
  const wide = width >= desktopBreakpoint;
  const { items, doneCount, update, ready } = useAmal();
  const [activeId, setActiveId] = useState<string | null>(null); // null = first in the list
  const signedIn = !!useSession().data?.user?.id;
  const a = items.find(i => i.id === activeId) ?? items[0];
  const nextUndone = () => items.find(i => !i.done && i.id !== a.id);
  const count = () => {
    const reached = a.count + 1 === a.target;
    update(a.id, n => n + 1);
    if (reached) success(); else tick();
  };

  return (
    <Screen maxWidth={1030} header={<GlobalHeader />}>
      <PageHero title="আজকের আমল ও যিকির" subtitle={bnDate(new Date())} Icon={CalendarCheck} />

      {/* Today's progress: one mark per zikr in the admin-managed list. */}
      <View accessible accessibilityLabel={`আজকের আমল: ${bn(items.length)}টির মধ্যে ${bn(doneCount)}টি সম্পন্ন`}
        style={[{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderRadius: radius.xl, backgroundColor: c.hero, borderWidth: 1, borderColor: c.heroDeep, overflow: 'hidden' }, cardShadow]}>
        <Atmosphere variant="hero" />

        <Domes color={c.onHero} height={48} />
        <View><CheckCircle2 color={c.onHero} size={42} strokeWidth={2} /></View>
        <View style={{ flex: 1, gap: 8, paddingLeft: 14, borderLeftWidth: 1, borderLeftColor: 'rgba(255,255,255,0.35)' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <T v="appTitle" style={{ color: c.onHero, fontSize: fs(1.3), lineHeight: fs(1.7) }}>আজকের আমল</T>
            <View style={{ backgroundColor: c.surface, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 2 }}>
              <T v="bodyMedium" tone="primary" style={{ fontVariant: ['tabular-nums'] }}>{bn(doneCount)}/{bn(items.length)}</T>
            </View>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap', backgroundColor: 'rgba(255,255,255,0.14)', borderRadius: 18, padding: 6, borderWidth: 1, borderColor: c.onHero }}>
            {items.map(i => (
              <View key={i.id} style={{ width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: c.onHero, backgroundColor: i.done ? c.onHero : 'transparent' }}>
                {i.done ? <CheckCircle2 color={c.hero} size={18} strokeWidth={2.2} /> : null}
              </View>
            ))}
          </View>
        </View>
      </View>

      <View style={{ flexDirection: wide ? 'row' : 'column', gap: wide ? 16 : 0 }}>
      <View style={{ flex: 1, minWidth: 0 }}>
      <View style={[{ alignItems: 'center', paddingHorizontal: 12, paddingTop: 16, paddingBottom: 8, marginTop: 12, borderRadius: radius.xl, backgroundColor: c.sage, borderWidth: 1, borderColor: c.line, overflow: 'hidden' }, cardShadow]}>
        <Atmosphere variant="sage" />
        <Pattern size={126} corner="tr" opacity={0.26} panel />
        <Enter key={a.id} variant="rise" style={{ alignItems: 'center' }}>
          {a.arabic ? <T v="arabicLarge" style={{ textAlign: 'center' }}>{a.arabic}</T> : null}
          <T v="cardTitle">{a.title}</T>
          {a.meaning ? <T v="meta" tone="muted">অর্থ: {a.meaning}</T> : null}
        </Enter>

        <Tap
          scaleTo={0.97}
          accessibilityRole="button"
          accessibilityLabel={`গণনা করুন, এখন ${bn(a.count)}`}
          accessibilityHint="চাপ দিলে এক বার গণনা হবে"
          disabled={!ready}
          onPress={count}
          style={{ marginTop: 14, marginBottom: 6, alignItems: 'center', justifyContent: 'center' }}
        >
          <Ring value={a.count} target={a.target} size={wide ? 264 : Math.min(226, width - 66)} />
          <View style={{ position: 'absolute', alignItems: 'center' }}>
            <Pop trigger={`${a.id}:${a.count}`}>
              <T v="display" style={{ fontSize: fs(3.6), lineHeight: fs(3.8), fontVariant: ['tabular-nums'] }}>{bn(a.count)}</T>
            </Pop>
            <T v="meta" tone="muted">{bn(a.target)} বারের মধ্যে</T>
          </View>
        </Tap>
        <T v="meta" tone="ink2" style={{ marginBottom: 12 }}>{a.done ? 'আলহামদুলিল্লাহ, আজকের লক্ষ্য পূর্ণ হয়েছে' : 'বৃত্তে চাপ দিলে এক বার গণনা হবে'}</T>
      </View>

      <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
        <Button kind="secondary" label="এক কমান" icon={<Undo2 color={c.ink} size={fs(1.2)} strokeWidth={1.75} />} onPress={() => update(a.id, n => n - 1)} />
        <Button kind="secondary" label="আবার শুরু" icon={<RotateCcw color={c.ink} size={fs(1.2)} strokeWidth={1.75} />} onPress={() => update(a.id, () => 0)} />
      </View>
      {a.done && nextUndone() ? <View style={{ marginTop: 10 }}><Button label={`পরের আমল: ${nextUndone()!.title}`} onPress={() => setActiveId(nextUndone()!.id)} /></View> : null}
      <View style={{ flexDirection: 'row', gap: 6, justifyContent: 'center', alignItems: 'center', marginTop: 10 }} accessibilityLiveRegion="polite">
        <CheckCircle2 color={c.muted} size={fs(1)} strokeWidth={1.75} />
        <T v="meta" tone="muted" style={{ flexShrink: 1 }}>{signedIn ? 'আপনার অ্যাকাউন্টে সেভ হচ্ছে · সব ডিভাইসে মিলবে' : 'এই ফোনে সেভ হচ্ছে · লগইন করলে সব ডিভাইসে মিলবে'}</T>
      </View>

      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
      <SectionTitle first={wide}>আজকের লিস্ট</SectionTitle>
      <View style={{ gap: 10 }}>
      {items.map((i, idx) => {
        const on = i.id === a.id;
        const Box = i.done ? SquareCheck : Square;
        return (
          <Enter key={i.id} index={idx}>
          <Tap scaleTo={0.98} accessibilityRole="button" accessibilityState={{ selected: on, checked: i.done }}
            accessibilityLabel={`${i.title}, ${bn(i.count)} / ${bn(i.target)}${i.done ? ', সম্পন্ন' : ''}`} onPress={() => setActiveId(i.id)}
            style={[{ flexDirection: 'row', alignItems: 'center', padding: 14, minHeight: 64, gap: 12, borderRadius: radius.lg, backgroundColor: on ? c.primarySoft : c.sageSoft, borderWidth: 1, borderColor: on ? c.primary : isDark ? c.line : c.surface, overflow: 'hidden' }, cardShadow]}>
            <Atmosphere variant="sage" opacity={on ? 0.36 : 0.9} />
            <View><PrayerBeads color={c.primaryText} size={29} /></View>
            <Toggle on={on} axis="y" style={{ width: 4, alignSelf: 'stretch', borderRadius: 2, backgroundColor: c.primary }} />
            <View style={{ flex: 1 }}>
              <T v="cardTitle" tone={on || i.done ? 'primary' : 'ink'}>{i.title}</T>
              {i.meaning ? <T v="meta" tone="ink2">{i.meaning}</T> : null}
            </View>
            <T tone="ink2" style={{ fontVariant: ['tabular-nums'] }}>{bn(i.count)}/{bn(i.target)}</T>
            <View><Box color={i.done ? c.primaryText : c.muted} fill={i.done ? c.primarySoft : 'none'} size={28} strokeWidth={1.75} /></View>
          </Tap>
          </Enter>
        );
      })}
      </View>
      </View>
      </View>
    </Screen>
  );
}
