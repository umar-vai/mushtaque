import { View } from 'react-native';
import { T } from '@/components/T';
import type { Field } from '@/lib/adminConfig';

/** Native: large uploads are done from the website on a computer (keeps the app small and simple). */
export function FileField({ value }: { field: Field; value?: string | null; onUploaded: (key: string, size: number) => void }) {
  return (
    <View style={{ gap: 4 }}>
      {value ? <T v="meta" tone="muted" numberOfLines={1}>বর্তমান ফাইল: {value.split('/').pop()}</T> : null}
      <T v="meta" tone="muted">ফাইল আপলোড কম্পিউটারে ওয়েবসাইট থেকে করুন।</T>
    </View>
  );
}
