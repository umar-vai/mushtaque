import { useState } from 'react';
import { Pressable, View } from 'react-native';
import Svg, { Circle, G, Rect } from 'react-native-svg';
import { CheckCircle2, RotateCcw, Undo2 } from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { useAmal } from '@/lib/amal';
import { bn, bnDate } from '@/lib/bn';
import { Screen } from '@/components/Screen';
import { AppBar } from '@/components/AppBar';
import { Button } from '@/components/Button';
import { SectionTitle } from '@/components/Ornament';
import { T } from '@/components/T';

function Ring({ value, target }: { value: number; target: number }) {
  const { c } = useTheme();
  const R = 118, L = 2 * Math.PI * R, p = Math.min(1, value / target);
  return (
    <Svg width={264} height={264} viewBox="0 0 264 264">
      <Circle cx={132} cy={132} r={128} fill="none" stroke={c.gold} strokeWidth={1} />
      <Circle cx={132} cy={132} r={R} fill={c.surface} stroke={c.surface2} strokeWidth={8} />
      <Circle cx={132} cy={132} r={R} fill="none" stroke={c.primary2} strokeWidth={8} strokeLinecap="round" strokeDasharray={`${L}`} strokeDashoffset={L * (1 - p)} transform="rotate(-90 132 132)" />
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
  const [activeId, setActiveId] = useState(items[0].id);
  const a = items.find(i => i.id === activeId) ?? items[0];
  const nextUndone = () => items.find(i => !i.done && i.id !== a.id);

  return (
    <Screen header={<AppBar title="আজকের আমল" subtitle={`${bnDate(new Date())} · ${bn(doneCount)} / ${bn(items.length)} সম্পন্ন`} />}>
      <View style={{ alignItems: 'center', paddingTop: 4 }}>
        {a.arabic ? <T v="arabicLarge" style={{ textAlign: 'center' }}>{a.arabic}</T> : null}
        <T v="cardTitle">{a.title}</T>
        {a.meaning ? <T v="meta" tone="muted">অর্থ: {a.meaning}</T> : null}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`গণনা করুন, এখন ${bn(a.count)}`}
          accessibilityHint="চাপ দিলে এক বার গণনা হবে"
          disabled={!ready}
          onPress={() => update(a.id, n => n + 1)}
          style={({ pressed }) => ({ marginTop: 14, marginBottom: 6, transform: [{ scale: pressed ? 0.985 : 1 }], alignItems: 'center', justifyContent: 'center' })}
        >
          <Ring value={a.count} target={a.target} />
          <View style={{ position: 'absolute', alignItems: 'center' }}>
            <T v="display" style={{ fontSize: fs(3.6), lineHeight: fs(3.8), fontVariant: ['tabular-nums'] }}>{bn(a.count)}</T>
            <T v="meta" tone="muted">{bn(a.target)} বারের মধ্যে</T>
          </View>
        </Pressable>
        <T v="meta" tone="muted" style={{ marginBottom: 12 }}>{a.done ? 'আলহামদুলিল্লাহ, আজকের লক্ষ্য পূর্ণ হয়েছে' : 'বৃত্তে চাপ দিলে এক বার গণনা হবে'}</T>
      </View>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Button kind="secondary" label="এক কমান" icon={<Undo2 color={c.ink} size={fs(1.2)} strokeWidth={1.75} />} onPress={() => update(a.id, n => n - 1)} />
        <Button kind="secondary" label="আবার শুরু" icon={<RotateCcw color={c.ink} size={fs(1.2)} strokeWidth={1.75} />} onPress={() => update(a.id, () => 0)} />
      </View>
      {a.done && nextUndone() ? <View style={{ marginTop: 10 }}><Button label={`পরের আমল: ${nextUndone()!.title}`} onPress={() => setActiveId(nextUndone()!.id)} /></View> : null}
      <View style={{ flexDirection: 'row', gap: 6, justifyContent: 'center', alignItems: 'center', marginTop: 10 }} accessibilityLiveRegion="polite">
        <CheckCircle2 color={c.muted} size={fs(1)} strokeWidth={1.75} />
        <T v="meta" tone="muted">এই ফোনে সংরক্ষিত হচ্ছে · লগ ইন করলে সব ডিভাইসে মিলবে</T>
      </View>

      <SectionTitle>আজকের তালিকা</SectionTitle>
      {items.map(i => {
        const on = i.id === a.id;
        return (
          <Pressable key={i.id} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => setActiveId(i.id)}
            style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: c.line, minHeight: 56, gap: 12 }}>
            <View style={{ width: 4, alignSelf: 'stretch', borderRadius: 2, backgroundColor: on ? c.primary : 'transparent' }} />
            <T v="bodyMedium" tone={on || i.done ? 'primary' : 'ink'} style={{ flex: 1 }}>{i.title}</T>
            {i.done ? <CheckCircle2 color={c.primaryText} size={fs(1.2)} strokeWidth={1.75} /> : null}
            <T tone="ink2" style={{ fontVariant: ['tabular-nums'] }}>{bn(i.count)}/{bn(i.target)}</T>
          </Pressable>
        );
      })}
    </Screen>
  );
}
