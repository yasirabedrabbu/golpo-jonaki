import type {Emotion} from '../characters/mouth';

export type Gesture = 'talk' | 'laugh' | 'cry' | 'cough' | 'whisper' | 'shout' | 'gasp' | 'think' | 'pride' | 'sigh' | 'tremble';

const emotions: Record<Emotion, string> = {
  happy: 'affectionate|amused|cheeky|cheerful|chuckles|energetic|excited|generous|gently|giggles|happy|hopeful|inspiring|joyful|kindly|laughs|mocking|playful|relieved|sly|smiling|sweetly|teasing|tender|warmly',
  sad: 'ashamed|bitter|crying|embarrassed|emotional|exhausted|groaning|guilty|humbled|nostalgic|pleading|remembering|sad|sheepish|sniffles|sobbing|tearful|tired|voice breaking|weak|weakly|whining',
  angry: 'angry|annoyed|defensive|demanding|disgusted|frustrated|irritated|offended|rough|stern',
  surprised: 'confused|curious|gasps|shocked|startled|stunned|surprised|yelps',
  scared: 'alarmed|frightened|hesitant|horrified|nervous|panicking|scared|screaming|shaky|stammering|trembling|urgent|worried',
  neutral: 'after a long pause|bored|brave|businesslike|calm|confident|conflicted|coughs|deep breath|determined|dignified|distant|dramatic|dry|fake deep voice|firm|grunts|honest|innocent|instantly|long pause|loud|low|mouth full|mumbling|muttering|mysterious|panting|polite|proud|quickly|quietly|radio voice|reading|reading aloud|serious|shouting|shushing|sighs|sincere|sleepy|slow|soft|softly|solemn|steady|straining|suspicious|thinking|thoughtful|whispering',
};

const gestures: Partial<Record<Gesture, string>> = {
  laugh: 'laughs|chuckles|giggles',
  cry: 'crying|sobbing|tearful|sniffles|voice breaking',
  cough: 'coughs',
  whisper: 'whispering|shushing|muttering',
  shout: 'shouting|screaming|loud|yelps',
  gasp: 'gasps|startled|shocked',
  think: 'thinking|thoughtful|suspicious',
  pride: 'proud|confident|dignified|brave|determined',
  sigh: 'sighs|deep breath',
  tremble: 'trembling|shaky',
};

export const TAGS: Record<string, {emotion: Emotion; gesture: Gesture}> = {};
for (const [emotion, list] of Object.entries(emotions))
  for (const tag of list.split('|')) TAGS[tag] = {emotion: emotion as Emotion, gesture: 'talk'};
for (const [gesture, list] of Object.entries(gestures))
  for (const tag of list!.split('|')) TAGS[tag].gesture = gesture as Gesture;

export const readTags = (tags: string[]) => {
  const found = tags.map((t) => {
    const v = TAGS[t];
    if (!v) throw new Error(`Unmapped audio tag: [${t}]`);
    return v;
  });
  return {
    emotion: found.find((f) => f.emotion !== 'neutral')?.emotion ?? ('neutral' as Emotion),
    gesture: found.find((f) => f.gesture !== 'talk')?.gesture ?? ('talk' as Gesture),
  };
};