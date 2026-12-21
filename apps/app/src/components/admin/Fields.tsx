import { Pressable, TextInput, View, type TextInputProps } from 'react-native';
import { fonts, minTapTarget, radius } from '@drmushtaque/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { T } from '@/components/T';
import { Chip } from '@/components/Button';
import type { Field } from '@/lib/adminConfig';
import { inputSize } from '@/components/SearchField';
import { FileField } from './FileField';
import { YouTubeField } from './YouTubeField';

export function Input({ multiline, arabic, style, ...rest }: TextInputProps & { arabic?: boolean }) {
  const { c, fs, f } = useTheme();
  return (
    <TextInput
      placeholderTextColor={c.muted}
      multiline={multiline}
      textAlignVertical={multiline ? 'top' : 'center'}
      {...rest}
      style={[{
        minHeight: multiline ? 140 : minTapTarget + 4, paddingHorizontal: 14, paddingVertical: 10, borderRadius: radius.md,
        borderWidth: 1, borderColor: c.line2, backgroundColor: c.paper, color: c.ink,
        fontFamily: arabic ? fonts.arabic : f.body, fontSize: inputSize(fs(arabic ? 1.4 : 1)), lineHeight: fs(arabic ? 2.2 : 1.6),
        writingDirection: arabic ? 'rtl' : 'ltr', textAlign: arabic ? 'right' : 'left',
      }, style]}
    />
  );
}

export function FieldRow({ field, value, onChange, setOther, error, values }: {
  field: Field; value: any; onChange: (v: any) => void; setOther: (name: string, v: any) => void; error?: string; values?: Record<string, any>;
}) {
  const { c } = useTheme();
  const label = (
    <T v="bodyMedium">{field.label}{field.required ? <T tone="gold"> *</T> : null}</T>
  );
  let control: React.ReactNode;
  switch (field.type) {
    case 'select':
      control = (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {field.options!.map(o => <Chip key={String(o.value)} label={o.label} selected={(value ?? null) === o.value} onPress={() => onChange(o.value)} />)}
        </View>
      );
      break;
    case 'bool':
      control = (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Chip label="হ্যাঁ" selected={!!value} onPress={() => onChange(true)} />
          <Chip label="না" selected={!value} onPress={() => onChange(false)} />
        </View>
      );
      break;
    case 'youtube':
      control = <YouTubeField value={value} onChange={onChange} title={values?.title ?? null} setTitle={t => setOther('title', t)} />;
      break;
    case 'file':
      control = <FileField field={field} value={value} onUploaded={(key, size) => { onChange(key); if (field.sizeField) setOther(field.sizeField, size); }} />;
      break;
    default:
      control = (
        <Input
          value={value == null ? '' : String(value)}
          onChangeText={t => onChange(field.type === 'number' ? (t === '' ? null : Number(t.replace(/[^\d-]/g, ''))) : t)}
          multiline={field.type === 'textarea' || field.type === 'richtext' || field.type === 'arabic'}
          arabic={field.type === 'arabic'}
          keyboardType={field.type === 'number' ? 'number-pad' : 'default'}
          placeholder={field.type === 'datetime' ? 'যেমন ২০২৬-১২-২০ ১৮:৩০' : undefined}
          style={field.type === 'richtext' ? { minHeight: 320 } : undefined}
          accessibilityLabel={field.label}
        />
      );
  }
  return (
    <View style={{ gap: 8 }}>
      {label}
      {control}
      {field.type === 'richtext' ? <T v="meta" tone="muted">সাধারণভাবে লিখুন; খালি লাইন দিলে নতুন অনুচ্ছেদ হবে। পুরনো পেজের ফরম্যাট (HTML) থাকলে তা-ই রাখা হবে।</T> : null}
      {field.hint ? <T v="meta" tone="muted">{field.hint}</T> : null}
      {error ? <T v="meta" style={{ color: c.danger }}>{error}</T> : null}
    </View>
  );
}

export function ListRow({ title, meta, onPress }: { title: string; meta?: string; onPress: () => void }) {
  const { c } = useTheme();
  return (
    <Pressable accessibilityRole="button" onPress={onPress}
      style={({ pressed }) => ({ minHeight: 64, paddingHorizontal: 16, paddingVertical: 10, justifyContent: 'center', borderTopWidth: 1, borderTopColor: c.line, backgroundColor: pressed ? c.surface2 : 'transparent' })}>
      <T v="bodyMedium" numberOfLines={2}>{title}</T>
      {meta ? <T v="meta" tone="muted" numberOfLines={1}>{meta}</T> : null}
    </Pressable>
  );
}
