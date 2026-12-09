import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, View } from 'react-native';
import Svg, { Circle, G, Rect } from 'react-native-svg';
import { CheckCircle2, RotateCcw, Undo2 } from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { useAmal } from '@/lib/amal';
import { useSession } from '@/lib/session';
import { bn, bnDate } from '@/lib/bn';
import { Screen } from '@/components/Screen';
import { AppBar } from '@/components/AppBar';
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

function Ring({ value, target }: { value: number; target: number }) {
  const { c } = useTheme();
  const R = 118, L = 2 * Math.PI * R, p = Math.min(1, value / target);
  const offset = useGlide(L * (1 - p));
  return (
    <Svg width={264} height={264} viewBox="0 0 264 264">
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
  const { c, fs } = useTheme();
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
    <Screen header={<AppBar title="আজকের আমল" subtitle={`${bnDate(new Date())} · ${bn(doneCount)} / ${bn(items.length)} সম্পন্ন`} />}>
      <View style={{ alignItems: 'center', paddingTop: 4 }}>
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
          <Ring value={a.count} target={a.target} />
          <View style={{ position: 'absolute', alignItems: 'center' }}>
            <Pop trigger={`${a.id}:${a.count}`}>
              <T v="display" style={{ fontSize: fs(3.6), lineHeight: fs(3.8), fontVariant: ['tabular-nums'] }}>{bn(a.count)}</T>
            </Pop>
            <T v="meta" tone="muted">{bn(a.target)} বারের মধ্যে</T>
          </View>
        </Tap>
        <T v="meta" tone="muted" style={{ marginBottom: 12 }}>{a.done ? 'আলহামদুলিল্লাহ, আজকের লক্ষ্য পূর্ণ হয়েছে' : 'বৃত্তে চাপ দিলে এক বার গণনা হবে'}</T>
      </View>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Button kind="secondary" label="এক কমান" icon={<Undo2 color={c.ink} size={fs(1.2)} strokeWidth={1.75} />} onPress={() => update(a.id, n => n - 1)} />
        <Button kind="secondary" label="আবার শুরু" icon={<RotateCcw color={c.ink} size={fs(1.2)} strokeWidth={1.75} />} onPress={() => update(a.id, () => 0)} />
      </View>
      {a.done && nextUndone() ? <View style={{ marginTop: 10 }}><Button label={`পরের আমল: ${nextUndone()!.title}`} onPress={() => setActiveId(nextUndone()!.id)} /></View> : null}
      <View style={{ flexDirection: 'row', gap: 6, justifyContent: 'center', alignItems: 'center', marginTop: 10 }} accessibilityLiveRegion="polite">
        <CheckCircle2 color={c.muted} size={fs(1)} strokeWidth={1.75} />
        <T v="meta" tone="muted" style={{ flexShrink: 1 }}>{signedIn ? 'আপনার হিসাবে সংরক্ষিত হচ্ছে · সব ডিভাইসে মিলবে' : 'এই ফোনে সংরক্ষিত হচ্ছে · প্রবেশ করলে সব ডিভাইসে মিলবে'}</T>
      </View>

      <SectionTitle>আজকের তালিকা</SectionTitle>
      {items.map((i, idx) => {
        const on = i.id === a.id;
        return (
          <Enter key={i.id} index={idx}>
          <Tap scaleTo={0.99} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => setActiveId(i.id)}
            style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: c.line, minHeight: 56, gap: 12 }}>
            <Toggle on={on} axis="y" style={{ width: 4, alignSelf: 'stretch', borderRadius: 2, backgroundColor: c.primary }} />
            <T v="bodyMedium" tone={on || i.done ? 'primary' : 'ink'} style={{ flex: 1 }}>{i.title}</T>
            {i.done ? <Enter variant="scale"><CheckCircle2 color={c.primaryText} size={fs(1.2)} strokeWidth={1.75} /></Enter> : null}
            <T tone="ink2" style={{ fontVariant: ['tabular-nums'] }}>{bn(i.count)}/{bn(i.target)}</T>
          </Tap>
          </Enter>
        );
      })}
    </Screen>
  );
}
