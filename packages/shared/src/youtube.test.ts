import { describe, expect, it } from 'vitest';
import { parseYouTubeId } from './index';

describe('parseYouTubeId', () => {
  it.each([
    ['https://www.youtube.com/watch?v=KWHjCk1C1rc', 'KWHjCk1C1rc'],
    ['https://youtube.com/watch?feature=share&v=KWHjCk1C1rc&t=30', 'KWHjCk1C1rc'],
    ['https://youtu.be/KWHjCk1C1rc?si=abc', 'KWHjCk1C1rc'],
    ['https://m.youtube.com/watch?v=KWHjCk1C1rc', 'KWHjCk1C1rc'],
    ['https://www.youtube.com/shorts/KWHjCk1C1rc', 'KWHjCk1C1rc'],
    ['https://www.youtube.com/live/KWHjCk1C1rc?feature=shared', 'KWHjCk1C1rc'],
    ['https://www.youtube.com/embed/KWHjCk1C1rc', 'KWHjCk1C1rc'],
    ['  KWHjCk1C1rc ', 'KWHjCk1C1rc'],
  ])('%s', (input, id) => expect(parseYouTubeId(input)).toBe(id));

  it('rejects things that are not a video link', () => {
    expect(parseYouTubeId('https://www.youtube.com/@DrMushtaque')).toBeNull();
    expect(parseYouTubeId('hello')).toBeNull();
    expect(parseYouTubeId('https://youtu.be/KWHjCk1C1rcEXTRA')).toBeNull();
    expect(parseYouTubeId('')).toBeNull();
  });
});
