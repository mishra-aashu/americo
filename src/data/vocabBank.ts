import { VocabItem } from '../types';

export const DEFAULT_VOCAB_BANK: VocabItem[] = [
  // Day 1 — Daily Essentials
  {
    id: 'vocab-1',
    word: 'swamped',
    ipa: '/swɑːmpt/',
    partOfSpeech: 'adjective',
    meaning: 'Overwhelmed with too much work or too many tasks to handle.',
    americanUsageNote: 'Super common in casual US speech instead of "very busy".',
    example: 'Sorry I missed your call—I have been completely swamped all week.',
    synonyms: ['overwhelmed', 'buried', 'slammed'],
    category: 'Daily Essentials',
    dayNumber: 1
  },
  {
    id: 'vocab-2',
    word: 'figure out',
    ipa: '/ˈfɪɡjər aʊt/',
    partOfSpeech: 'phrasal verb',
    meaning: 'To understand something or find a solution after thinking about it.',
    americanUsageNote: 'Links smoothly as "fig-yer-out" with Flap T at the end.',
    example: 'Give me ten minutes and I will figure out why the API is failing.',
    synonyms: ['solve', 'work out', 'decode'],
    category: 'Natural Phrasals',
    dayNumber: 1
  },
  {
    id: 'vocab-3',
    word: 'legit',
    ipa: '/ləˈdʒɪt/',
    partOfSpeech: 'adjective',
    meaning: 'Genuine, authentic, trustworthy, or surprisingly good.',
    americanUsageNote: 'Notice the soft schwa /ə/ on the first syllable: "luh-JIT".',
    example: 'That neighborhood taco spot is legit—best carnitas in town.',
    synonyms: ['authentic', 'genuine', 'solid'],
    category: 'Daily Essentials',
    dayNumber: 1
  },
  {
    id: 'vocab-4',
    word: 'touch base',
    ipa: '/tʌtʃ beɪs/',
    partOfSpeech: 'idiom',
    meaning: 'To briefly connect or check in with someone to share updates.',
    americanUsageNote: 'Heard daily in US offices and friendly texts alike.',
    example: 'Let us touch base tomorrow morning before the client demo.',
    synonyms: ['check in', 'catch up', 'sync'],
    category: 'Work & Tech',
    dayNumber: 1
  },
  {
    id: 'vocab-5',
    word: 'straightforward',
    ipa: '/ˌstreɪtˈfɔːrwərd/',
    partOfSpeech: 'adjective',
    meaning: 'Simple, clear, and easy to understand or complete.',
    americanUsageNote: 'Keep both R sounds rhotic: "-for-werd".',
    example: 'Once you read the docs, the setup is pretty straightforward.',
    synonyms: ['clear-cut', 'uncomplicated', 'direct'],
    category: 'Work & Tech',
    dayNumber: 1
  },

  // Day 2 — Nuance & Conversational Flow
  {
    id: 'vocab-6',
    word: 'awkward',
    ipa: '/ˈɔːkwərd/',
    partOfSpeech: 'adjective',
    meaning: 'Uncomfortable, socially clumsy, or hard to deal with.',
    americanUsageNote: 'Watch the W + R combo: round lips for "-werd".',
    example: 'There was an awkward silence right after his mic cut out.',
    synonyms: ['uncomfortable', 'clumsy', 'tense'],
    category: 'Daily Essentials',
    dayNumber: 2
  },
  {
    id: 'vocab-7',
    word: 'wrap up',
    ipa: '/ræp ʌp/',
    partOfSpeech: 'phrasal verb',
    meaning: 'To finish or bring a meeting, task, or day to an end.',
    americanUsageNote: 'Silent W at the start! Links as "ra-pup".',
    example: 'Let us wrap up this call and send the notes over.',
    synonyms: ['conclude', 'finish up', 'close out'],
    category: 'Natural Phrasals',
    dayNumber: 2
  },
  {
    id: 'vocab-8',
    word: 'subtle',
    ipa: '/ˈsʌtəl/',
    partOfSpeech: 'adjective',
    meaning: 'Delicate, understated, or not immediately obvious.',
    americanUsageNote: 'The "b" is completely silent! Pronounced "SUH-duhl" with Flap T.',
    example: 'There is a subtle difference between American and British intonation.',
    synonyms: ['understated', 'nuanced', 'faint'],
    category: 'Nuance & Tone',
    dayNumber: 2
  },
  {
    id: 'vocab-9',
    word: 'ballpark',
    ipa: '/ˈbɔːlpɑːrk/',
    partOfSpeech: 'noun / adjective',
    meaning: 'A rough estimate or approximate range.',
    americanUsageNote: 'Comes from baseball; huge staple of US everyday & business talk.',
    example: 'Can you give me a ballpark figure for how long the migration takes?',
    synonyms: ['rough estimate', 'approximation', 'guess'],
    category: 'Work & Tech',
    dayNumber: 2
  },
  {
    id: 'vocab-10',
    word: 'catch on',
    ipa: '/kætʃ ɑːn/',
    partOfSpeech: 'phrasal verb',
    meaning: 'To finally understand something, or to become popular.',
    americanUsageNote: 'Flat /æ/ in "catch" + open jaw /ɑː/ in "on".',
    example: 'It took a couple of days, but the new workflow started to catch on.',
    synonyms: ['understand', 'click', 'gain traction'],
    category: 'Natural Phrasals',
    dayNumber: 2
  },

  // Day 3 — Work, Clarity & Impact
  {
    id: 'vocab-11',
    word: 'articulate',
    ipa: '/ɑːrˈtɪkjələt/',
    partOfSpeech: 'adjective / verb',
    meaning: 'Able to express ideas clearly and fluently.',
    americanUsageNote: 'Pronounced "-luh t" as an adjective vs "-layt" as a verb!',
    example: 'She is remarkably articulate when explaining complex architecture.',
    synonyms: ['eloquent', 'clear', 'expressive'],
    category: 'Nuance & Tone',
    dayNumber: 3
  },
  {
    id: 'vocab-12',
    word: 'bandwidth',
    ipa: '/ˈbændwɪdθ/',
    partOfSpeech: 'noun',
    meaning: 'Available time, mental energy, or capacity to take on extra work.',
    americanUsageNote: 'Flat /æ/ on "band", clean /w/, and unvoiced /θ/ at the very end.',
    example: 'I would love to help, but I do not have the bandwidth this sprint.',
    synonyms: ['capacity', 'availability', 'headroom'],
    category: 'Work & Tech',
    dayNumber: 3
  },
  {
    id: 'vocab-13',
    word: 'double down',
    ipa: '/ˈdʌbəl daʊn/',
    partOfSpeech: 'phrasal verb',
    meaning: 'To commit even more strongly to a strategy or decision.',
    americanUsageNote: 'Keep "double" short with /ʌ/ ("duh-bull").',
    example: 'Instead of pivoting, the team decided to double down on mobile UX.',
    synonyms: ['commit', 'reinforce', 'lean into'],
    category: 'Natural Phrasals',
    dayNumber: 3
  },
  {
    id: 'vocab-14',
    word: 'skeptical',
    ipa: '/ˈskɛptɪkəl/',
    partOfSpeech: 'adjective',
    meaning: 'Having doubts or not easily convinced without proof.',
    americanUsageNote: 'Americans spell it with a "k" (skeptical), British with a "c" (sceptical).',
    example: 'I was skeptical at first, but daily shadowing actually worked.',
    synonyms: ['doubtful', 'hesitant', 'unconvinced'],
    category: 'Nuance & Tone',
    dayNumber: 3
  },
  {
    id: 'vocab-15',
    word: 'wing it',
    ipa: '/wɪŋ ɪt/',
    partOfSpeech: 'idiom',
    meaning: 'To improvise or do something without preparing beforehand.',
    americanUsageNote: 'Link "-ng" smoothly into "it" without popping a hard G.',
    example: 'My slides failed to load, so I had to wing it during the Q&A.',
    synonyms: ['improvise', 'play by ear', 'ad-lib'],
    category: 'Daily Essentials',
    dayNumber: 3
  },

  // Day 4 — Precision & Everyday Fluency
  {
    id: 'vocab-16',
    word: 'hesitate',
    ipa: '/ˈhɛzəteɪt/',
    partOfSpeech: 'verb',
    meaning: 'To pause briefly out of uncertainty or reluctance.',
    americanUsageNote: 'Middle vowel reduces to schwa /ə/: "HEH-zuh-tayt".',
    example: 'Do not hesitate to interrupt if anything sounds unclear.',
    synonyms: ['pause', 'waver', 'hold back'],
    category: 'Daily Essentials',
    dayNumber: 4
  },
  {
    id: 'vocab-17',
    word: 'pragmatic',
    ipa: '/præɡˈmætɪk/',
    partOfSpeech: 'adjective',
    meaning: 'Focused on practical, realistic results rather than pure theory.',
    americanUsageNote: 'Flat /æ/ in BOTH the first and second syllables: "prag-MA-dik".',
    example: 'Let us take a pragmatic approach and ship the core features first.',
    synonyms: ['practical', 'realistic', 'grounded'],
    category: 'Nuance & Tone',
    dayNumber: 4
  },
  {
    id: 'vocab-18',
    word: 'follow through',
    ipa: '/ˈfɑːloʊ θruː/',
    partOfSpeech: 'phrasal verb',
    meaning: 'To complete a promise, plan, or commitment all the way to the end.',
    americanUsageNote: 'Open jaw /ɑː/ + gliding /oʊ/ + clean unvoiced TH /θ/.',
    example: 'Great ideas matter less if you do not follow through on execution.',
    synonyms: ['deliver', 'complete', 'execute'],
    category: 'Natural Phrasals',
    dayNumber: 4
  },
  {
    id: 'vocab-19',
    word: 'vague',
    ipa: '/veɪɡ/',
    partOfSpeech: 'adjective',
    meaning: 'Unclear, imprecise, or lacking specific details.',
    americanUsageNote: 'Teeth on bottom lip for /v/, then glide /eɪ/ ("vayg").',
    example: 'The bug report was too vague to reproduce the issue.',
    synonyms: ['unclear', 'ambiguous', 'fuzzy'],
    category: 'Nuance & Tone',
    dayNumber: 4
  },
  {
    id: 'vocab-20',
    word: 'heads-up',
    ipa: '/ˌhɛdz ˈʌp/',
    partOfSpeech: 'noun',
    meaning: 'An advance warning or quick notice so someone is prepared.',
    americanUsageNote: 'Links together as "hed-ZUP". Used constantly in emails and Slack.',
    example: 'Just a quick heads-up—the deploy window starts at five.',
    synonyms: ['advance notice', 'warning', 'briefing'],
    category: 'Work & Tech',
    dayNumber: 4
  },

  // Day 5 — High-Value Everyday Expressions
  {
    id: 'vocab-21',
    word: 'resilient',
    ipa: '/rɪˈzɪljənt/',
    partOfSpeech: 'adjective',
    meaning: 'Able to recover quickly from setbacks, failures, or stress.',
    americanUsageNote: 'Bunched /ɹ/ at start, soft /z/ buzz, and schwa ending "-yuhnt".',
    example: 'Building a resilient habit takes ten minutes a day, not cramming.',
    synonyms: ['adaptable', 'tough', 'elastic'],
    category: 'Nuance & Tone',
    dayNumber: 5
  },
  {
    id: 'vocab-22',
    word: 'hang out',
    ipa: '/hæŋ aʊt/',
    partOfSpeech: 'phrasal verb',
    meaning: 'To spend relaxed, casual time together with friends.',
    americanUsageNote: 'Flat /æ/ in "hang" + smooth link into "out".',
    example: 'Want to hang out at that coffee place after work?',
    synonyms: ['chill', 'spend time', 'get together'],
    category: 'Daily Essentials',
    dayNumber: 5
  },
  {
    id: 'vocab-23',
    word: 'scrappy',
    ipa: '/ˈskræpi/',
    partOfSpeech: 'adjective',
    meaning: 'Resourceful, determined, and effective even with limited resources.',
    americanUsageNote: 'Common American praise in startups and sports.',
    example: 'They built a scrappy prototype over the weekend and won the pitch.',
    synonyms: ['resourceful', 'determined', 'gritty'],
    category: 'Work & Tech',
    dayNumber: 5
  },
  {
    id: 'vocab-24',
    word: 'iron out',
    ipa: '/ˈaɪərn aʊt/',
    partOfSpeech: 'phrasal verb',
    meaning: 'To resolve small remaining problems or disagreements.',
    americanUsageNote: 'Careful! "Iron" is pronounced "EYE-ern", NOT "eye-ron"!',
    example: 'We just need to iron out a few edge cases before launch.',
    synonyms: ['smooth out', 'resolve', 'fix'],
    category: 'Natural Phrasals',
    dayNumber: 5
  },
  {
    id: 'vocab-25',
    word: 'candid',
    ipa: '/ˈkændɪd/',
    partOfSpeech: 'adjective',
    meaning: 'Honest, direct, and open without hiding uncomfortable truths.',
    americanUsageNote: 'Stress the first syllable with flat /æ/: "KAN-did".',
    example: 'I really appreciate your candid feedback on my presentation.',
    synonyms: ['frank', 'honest', 'forthright'],
    category: 'Nuance & Tone',
    dayNumber: 5
  },

  // Day 6 — Confident Communication
  {
    id: 'vocab-26',
    word: 'no-brainer',
    ipa: '/ˌnoʊ ˈbreɪnər/',
    partOfSpeech: 'noun',
    meaning: 'A decision or choice so obvious it requires almost no thought.',
    americanUsageNote: 'Glide /oʊ/ on "no", rhotic "-ner" at the end.',
    example: 'With free native audio and spaced repetition, practicing daily is a no-brainer.',
    synonyms: ['obvious choice', 'easy call', 'slam dunk'],
    category: 'Daily Essentials',
    dayNumber: 6
  },
  {
    id: 'vocab-27',
    word: 'pinpoint',
    ipa: '/ˈpɪnpɔɪnt/',
    partOfSpeech: 'verb / adjective',
    meaning: 'To locate or identify something with exact precision.',
    americanUsageNote: 'Keep /ɪ/ short and crisp in "pin".',
    example: 'Recording yourself helps pinpoint which vowels need extra practice.',
    synonyms: ['identify', 'spot', 'zero in on'],
    category: 'Work & Tech',
    dayNumber: 6
  },
  {
    id: 'vocab-28',
    word: 'on the same page',
    ipa: '/ɑːn ðə seɪm peɪdʒ/',
    partOfSpeech: 'idiom',
    meaning: 'Sharing the same understanding or agreement about a plan.',
    americanUsageNote: 'Soft voiced /ð/ in "the" and clear /eɪ/ glide in "same page".',
    example: 'Let us recap quickly to make sure everyone is on the same page.',
    synonyms: ['aligned', 'in agreement', 'synced up'],
    category: 'Work & Tech',
    dayNumber: 6
  },
  {
    id: 'vocab-29',
    word: 'compelling',
    ipa: '/kəmˈpɛlɪŋ/',
    partOfSpeech: 'adjective',
    meaning: 'So convincing, interesting, or powerful that it holds your attention.',
    americanUsageNote: 'First syllable reduces to schwa: "kuhm-PEL-ing".',
    example: 'She made a compelling case for redesigning the onboarding flow.',
    synonyms: ['persuasive', 'engaging', 'convincing'],
    category: 'Nuance & Tone',
    dayNumber: 6
  },
  {
    id: 'vocab-30',
    word: 'brush up on',
    ipa: '/brʌʃ ʌp ɑːn/',
    partOfSpeech: 'phrasal verb',
    meaning: 'To refresh your knowledge or skill in something you have not practiced recently.',
    americanUsageNote: 'Links smoothly: "bru-shuh-pahn".',
    example: 'I want to brush up on my American vowel sounds before the interview.',
    synonyms: ['refresh', 'review', 'polish'],
    category: 'Natural Phrasals',
    dayNumber: 6
  }
];
