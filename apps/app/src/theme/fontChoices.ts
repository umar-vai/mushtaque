import * as Font from 'expo-font';
import { TiroBangla_400Regular } from '@expo-google-fonts/tiro-bangla/400Regular';
import { HindSiliguri_400Regular } from '@expo-google-fonts/hind-siliguri/400Regular';
import { HindSiliguri_500Medium } from '@expo-google-fonts/hind-siliguri/500Medium';
import { HindSiliguri_600SemiBold } from '@expo-google-fonts/hind-siliguri/600SemiBold';
import { NotoSansBengali_400Regular } from '@expo-google-fonts/noto-sans-bengali/400Regular';
import { NotoSansBengali_500Medium } from '@expo-google-fonts/noto-sans-bengali/500Medium';
import { NotoSansBengali_600SemiBold } from '@expo-google-fonts/noto-sans-bengali/600SemiBold';
import { NotoSerifBengali_400Regular } from '@expo-google-fonts/noto-serif-bengali/400Regular';
import { NotoSerifBengali_500Medium } from '@expo-google-fonts/noto-serif-bengali/500Medium';
import { NotoSerifBengali_600SemiBold } from '@expo-google-fonts/noto-serif-bengali/600SemiBold';
import { AnekBangla_400Regular } from '@expo-google-fonts/anek-bangla/400Regular';
import { AnekBangla_500Medium } from '@expo-google-fonts/anek-bangla/500Medium';
import { AnekBangla_600SemiBold } from '@expo-google-fonts/anek-bangla/600SemiBold';
import { BalooDa2_400Regular } from '@expo-google-fonts/baloo-da-2/400Regular';
import { BalooDa2_500Medium } from '@expo-google-fonts/baloo-da-2/500Medium';
import { BalooDa2_600SemiBold } from '@expo-google-fonts/baloo-da-2/600SemiBold';
import { fonts } from '@drmushtaque/ui';

/** Bangla fonts the reader can pick in Settings. Files are downloaded only when a font is used or previewed. */
export type Families = { heading: string; body: string; bodyMedium: string; bodySemibold: string };
type Choice = { id: string; name: string; families: Families; files: Record<string, number> };

/** `files` lists regular, medium, semibold in that order; `heading` overrides the semibold for titles. */
const choice = (id: string, name: string, files: Record<string, number>, heading?: { name: string; file: number }): Choice => {
  const [body, bodyMedium, bodySemibold] = Object.keys(files);
  return {
    id, name,
    files: heading ? { ...files, [heading.name]: heading.file } : files,
    families: { heading: heading?.name ?? bodySemibold, body, bodyMedium, bodySemibold },
  };
};

export const FONT_CHOICES: Choice[] = [
  choice('noto-sans', 'নোটো সান্স', { NotoSansBengali_400Regular, NotoSansBengali_500Medium, NotoSansBengali_600SemiBold }),
  choice('hind', 'হিন্দ শিলিগুড়ি', { HindSiliguri_400Regular, HindSiliguri_500Medium, HindSiliguri_600SemiBold }, { name: fonts.heading, file: TiroBangla_400Regular }),
  choice('noto-serif', 'নোটো সেরিফ', { NotoSerifBengali_400Regular, NotoSerifBengali_500Medium, NotoSerifBengali_600SemiBold }),
  choice('anek', 'অনেক বাংলা', { AnekBangla_400Regular, AnekBangla_500Medium, AnekBangla_600SemiBold }),
  choice('baloo', 'বালু দা', { BalooDa2_400Regular, BalooDa2_500Medium, BalooDa2_600SemiBold }),
];

export const DEFAULT_FONT = FONT_CHOICES[0];

export const fontChoice = (id: string | undefined) => FONT_CHOICES.find(f => f.id === id) ?? DEFAULT_FONT;
export const loadFontChoice = (id: string) => Font.loadAsync(fontChoice(id).files);
