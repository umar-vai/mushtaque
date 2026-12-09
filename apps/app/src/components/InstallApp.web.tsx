import { useEffect, useState } from 'react';
import { useTheme } from '@/theme/ThemeProvider';
import { Download } from '@/components/icons';
import { Button } from './Button';
import { Card } from './Card';
import { SectionTitle } from './Ornament';
import { T } from './T';

type InstallEvent = Event & { prompt: () => Promise<unknown> };
const offer = () => (window as unknown as { __install?: InstallEvent }).__install;

/** "Put it on your phone's home screen": a button where the browser allows it, steps on iPhone. */
export function InstallApp() {
  const { c, fs } = useTheme();
  const [ready, setReady] = useState(() => !!offer());
  useEffect(() => {
    const on = () => setReady(true);
    window.addEventListener('installready', on);
    return () => window.removeEventListener('installready', on);
  }, []);
  const installed = window.matchMedia('(display-mode: standalone)').matches;
  const apple = /iPhone|iPad|iPod/.test(navigator.userAgent);
  if (installed || (!ready && !apple)) return null;
  return (
    <>
      <SectionTitle>অ্যাপ ইনস্টল</SectionTitle>
      <Card>
        <T>হোম স্ক্রিনে রাখলে এক চাপে খুলবে, ইন্টারনেট ছাড়াও চলবে।</T>
        {ready ? (
          <Button label="ইনস্টল করুন" icon={<Download color={c.onPrimary} size={fs(1.2)} strokeWidth={1.75} />}
            onPress={() => { offer()?.prompt().finally(() => setReady(false)); }} />
        ) : <T tone="ink2">Safari-র নিচের শেয়ার বাটন চাপুন, তারপর “Add to Home Screen” চাপুন।</T>}
      </Card>
    </>
  );
}
