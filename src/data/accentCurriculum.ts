import { AccentLesson } from '../types';

export const ACCENT_CURRICULUM: AccentLesson[] = [
  {
    id: 'unit-1-schwa-rhythm',
    unitNumber: 1,
    title: 'Mouth Posture, Stress & The Schwa',
    subtitle: 'Why American English flows smoothly instead of sounding choppy',
    level: 'Beginner',
    durationMin: 8,
    keySymbols: ['/ə/', 'ˈstress', 'un-stressed'],
    whyItMatters:
      'In General American (GenAm), only stressed syllables get full, clear vowels. Unstressed syllables relax into the neutral "schwa" sound (/ə/, like a soft "uh"). Getting stress + schwa right instantly transforms your rhythm more than any single consonant.',
    mouthMechanics: {
      tongue: 'Rest your tongue flat in the middle of your mouth—not pulled back or tense.',
      lipsAndJaw: 'Keep lips relaxed and jaw slightly dropped; no wide smile or tight rounding needed for /ə/.',
      airflow: 'Short, effortless exhale on unstressed syllables; save your breath push for the stressed syllable.',
      indianSpeakerTip:
        'Indian English often gives every syllable equal weight (syllable-timed) and pronounces every written vowel literally. In American English, "banana" is buh-NA-nuh (/bəˈnænə/), not ba-na-na!'
    },
    rules: [
      'Every multi-syllable word has ONE primary stressed syllable—say it slightly louder, longer, and higher in pitch.',
      'Unstressed a, e, i, o, u frequently collapse into a quick /ə/ ("uh") or /ɪ/ ("ih").',
      'Function words (to, for, of, and, the, can) reduce in normal speech: "going to" → "gonna", "for you" → "fer-yuh".'
    ],
    examples: [
      {
        word: 'banana',
        ipa: '/bəˈnænə/',
        naturalRespelling: 'buh-NA-nuh',
        tip: 'First and last "a" are quick, relaxed "uh" sounds. Stretch only the middle "NA".',
        sentence: 'I grabbed a banana before heading out.'
      },
      {
        word: 'support',
        ipa: '/səˈpɔːrt/',
        naturalRespelling: 'suh-PORT',
        tip: 'Do not say "sup-port" with a heavy "u". Make "suh" super quick and light.',
        sentence: 'Thanks so much for your support on this.'
      },
      {
        word: 'comfortable',
        ipa: '/ˈkʌmftərbəl/',
        naturalRespelling: 'KUMF-ter-bull',
        tip: 'Americans drop the middle syllable completely—3 syllables, not 4 ("com-for-ta-ble").',
        sentence: 'Make yourself comfortable on the couch.'
      },
      {
        word: 'photography',
        ipa: '/fəˈtɑːɡrəfi/',
        naturalRespelling: 'fuh-TAH-gruh-fee',
        tip: 'Notice how stress shifts from PHOTO (/ˈfoʊtoʊ/) to phoTOgraphy (/fəˈtɑːɡrəfi/).',
        sentence: 'She got into street photography last summer.'
      }
    ],
    minimalPairs: [
      {
        wordA: 'PREsent (noun)',
        ipaA: '/ˈprɛzənt/',
        wordB: 'preSENT (verb)',
        ipaB: '/prɪˈzɛnt/',
        contrastNote: 'Nouns usually stress syllable 1; verbs often stress syllable 2.'
      },
      {
        wordA: 'REcord (noun)',
        ipaA: '/ˈrɛkərd/',
        wordB: 'reCORD (verb)',
        ipaB: '/rɪˈkɔːrd/',
        contrastNote: 'Notice the first vowel changes from /ɛ/ to /ɪ/ when unstressed!'
      },
      {
        wordA: 'can (stressed)',
        ipaA: '/kæn/',
        wordB: 'can (unstressed)',
        ipaB: '/kən/',
        contrastNote: '"I CAN do it" uses full /æ/; "I can DO it" reduces "can" to "kuhn".'
      }
    ],
    shadowingDrills: [
      {
        phrase: 'I have to go to the store for a minute.',
        connectedGuide: 'I haf-tuh go-duh-thuh store fer-uh mi-nit.',
        focus: 'Reduce "to", "the", "for", "a" into quick schwa links.'
      },
      {
        phrase: 'What are you planning to do today?',
        connectedGuide: 'Wha-der-yuh plan-ning tuh doo tuh-DAY?',
        focus: 'Keep "today" as tuh-DAY, never TOO-day.'
      }
    ]
  },
  {
    id: 'unit-2-american-r',
    unitNumber: 2,
    title: 'The American R & R-Colored Vowels',
    subtitle: 'Master the signature bunched /ɹ/ and endings like -er, -or, -ar',
    level: 'Beginner',
    durationMin: 10,
    keySymbols: ['/ɹ/', '/ɝ/', '/ɚ/', '/ɑːr/'],
    whyItMatters:
      'General American is strictly rhotic—meaning every written "R" is pronounced, whether at the start (red), middle (park), or end (car, water). Crucially, the tongue NEVER touches the roof of your mouth.',
    mouthMechanics: {
      tongue: 'Pull the tongue slightly back and bunch the middle up toward your back molars, OR curl the tip slightly up—with ZERO contact against the palate.',
      lipsAndJaw: 'Round and protrude your lips slightly (especially at the start of words like "red" or "right").',
      airflow: 'Continuous, voiced airflow through the narrow space above the bunched tongue.',
      indianSpeakerTip:
        'Avoid tapping or rolling your tongue tip against the ridge behind your teeth, and never drop the final "r" (like British "watah"). In "water", keep the tongue pulled back for a clean "-er" ending.'
    },
    rules: [
      'Never tap the tongue roof for R—if you feel a tap or buzz on your ridge, relax and pull back.',
      'Words spelled ir, ur, er, ear, wor (bird, turn, her, learn, work) all share the SAME stressed sound /ɝ/!',
      'At the end of words like "better", "mother", "dollar", use the relaxed /ɚ/ ("er") sound.'
    ],
    examples: [
      {
        word: 'water',
        ipa: '/ˈwɔːtər/',
        naturalRespelling: 'WAH-der',
        tip: 'Round lips for W, flap the T lightly, and pull the tongue back for a clear "-er".',
        sentence: 'Could I get a glass of cold water?'
      },
      {
        word: 'work',
        ipa: '/wɝːk/',
        naturalRespelling: 'wurk',
        tip: 'Do NOT say "vork" or "wark". Lips start in a tight circle for W, then immediately bunch tongue for /ɝ/.',
        sentence: 'I have to finish this work before five.'
      },
      {
        word: 'car',
        ipa: '/kɑːr/',
        naturalRespelling: 'kahr',
        tip: 'Open jaw for "ah", then smoothly glide the tongue back to finish the R.',
        sentence: 'Where did we park the car?'
      },
      {
        word: 'really',
        ipa: '/ˈrɪli/',
        naturalRespelling: 'REE-lee',
        tip: 'Start with lips slightly puckered BEFORE voicing the R so it sounds clean and American.',
        sentence: 'Wait, are you really moving to Seattle?'
      }
    ],
    minimalPairs: [
      {
        wordA: 'right',
        ipaA: '/raɪt/',
        wordB: 'light',
        ipaB: '/laɪt/',
        contrastNote: 'For L, tongue tip touches the ridge behind top teeth. For R, tongue tip floats in mid-air.'
      },
      {
        wordA: 'work',
        ipaA: '/wɝːk/',
        wordB: 'walk',
        ipaB: '/wɑːk/',
        contrastNote: 'Keep the tongue bunched in "work" vs flat and open in "walk".'
      },
      {
        wordA: 'bird',
        ipaA: '/bɝːd/',
        wordB: 'bed',
        ipaB: '/bɛd/',
        contrastNote: '"Bird", "word", "heard" all share the same /ɝ/ vowel.'
      }
    ],
    shadowingDrills: [
      {
        phrase: 'Her brother works near the corner store.',
        connectedGuide: 'Her bru-ther wurks neer thuh kor-ner stor.',
        focus: 'Pronounce all 6 R sounds smoothly without tapping.'
      },
      {
        phrase: 'Remember to bring a warmer sweater later.',
        connectedGuide: 'Ree-MEM-ber duh bring uh WAR-mer SWE-der LAY-der.',
        focus: 'Keep unstressed -er endings steady and rhotic.'
      }
    ]
  },
  {
    id: 'unit-3-flap-glottal-t',
    unitNumber: 3,
    title: 'Flap T, Glottal T & Silent T',
    subtitle: 'Why Americans say "wadder", "moun-n", and "innernet"',
    level: 'Core',
    durationMin: 9,
    keySymbols: ['[ɾ]', '[ʔ]', 'nt → n'],
    whyItMatters:
      'In American English, the letter "T" changes depending on where it sits. Pronouncing every T as a hard crisp /t/ (or retroflex ट) makes speech sound stiff or British. Mastering the 4 American T behaviors unlocks instant natural flow.',
    mouthMechanics: {
      tongue: 'For Flap T [ɾ], the tongue tip makes a super fast, soft tap on the alveolar ridge (right behind the top teeth—NOT curled back!).',
      lipsAndJaw: 'Keep lips neutral; for Glottal T [ʔ], stop the air briefly in your throat instead of moving your tongue.',
      airflow: 'Minimal burst of air on Flap T; full puff of air (aspiration) ONLY when T starts a stressed syllable (like "time" or "attack").',
      indianSpeakerTip:
        'Be careful not to curl your tongue back into a heavy retroflex "ट" or "ड". The American Flap T [ɾ] is ultra-light—almost like a gentle Spanish R or a super fast "d" on the gum ridge.'
    },
    rules: [
      'True /t/ (with puff of air): At the start of words or stressed syllables (top, tomorrow, attack).',
      'Flap T [ɾ] (sounds like soft "d"): When T or TT sits between two vowels and the second vowel is unstressed (water, better, city, party, get it).',
      'Glottal Stop [ʔ]: When T comes before an N sound in an unstressed syllable (mountain, button, written, certain).',
      'Silent T: Often dropped after N before an unstressed vowel (internet → "innernet", twenty → "twenny", center → "senner").'
    ],
    examples: [
      {
        word: 'better',
        ipa: '/ˈbɛɾər/',
        naturalRespelling: 'BEH-der',
        tip: 'Tap the tongue lightly on the ridge—never stop the airflow between "be" and "er".',
        sentence: 'This coffee tastes way better than yesterday.'
      },
      {
        word: 'mountain',
        ipa: '/ˈmaʊnʔn̩/',
        naturalRespelling: 'MOUN-(stop)-n',
        tip: 'Hold your tongue on the N position, stop air in the throat briefly, then release through the nose.',
        sentence: 'We hiked up the mountain at sunrise.'
      },
      {
        word: 'internet',
        ipa: '/ˈɪnərnɛt/',
        naturalRespelling: 'IN-ner-net',
        tip: 'Drop the middle T after N in casual speech; keep the final T unreleased or soft.',
        sentence: 'The internet went down during the call.'
      },
      {
        word: 'check it out',
        ipa: '/tʃɛk ɪɾ ˈaʊt/',
        naturalRespelling: 'che-ki-DOUT',
        tip: 'T between words ("it out") ALSO turns into a Flap T!',
        sentence: 'Hey, check it out—they launched the update.'
      }
    ],
    minimalPairs: [
      {
        wordA: 'latter / ladder',
        ipaA: '/ˈlæɾər/',
        wordB: 'writer / rider',
        ipaB: '/ˈraɪɾər/ vs /ˈraɪdər/',
        contrastNote: 'In GenAm, "latter" and "ladder" sound identical! In "writer", the vowel is slightly shorter than in "rider".'
      },
      {
        wordA: 'time (aspirated T)',
        ipaA: '/tʰaɪm/',
        wordB: 'city (flap T)',
        ipaB: '/ˈsɪɾi/',
        contrastNote: 'Hold a tissue in front of your mouth: it moves on "time", barely moves on "city".'
      }
    ],
    shadowingDrills: [
      {
        phrase: 'Put it on the table in a minute.',
        connectedGuide: 'Pu-di-don thuh tay-bull in-uh mi-nit.',
        focus: 'Link "put it on" with two smooth Flap Ts.'
      },
      {
        phrase: 'It is a little bit better today.',
        connectedGuide: 'It-suh li-dull bit be-der tuh-day.',
        focus: 'Combine Flap T in "little" and "better" with a clean schwa in "today".'
      }
    ]
  },
  {
    id: 'unit-4-american-vowels',
    unitNumber: 4,
    title: 'Signature American Vowels',
    subtitle: 'Flat /æ/, open /ɑː/, sheep vs ship (/iː/ vs /ɪ/), and gliding /oʊ/',
    level: 'Core',
    durationMin: 11,
    keySymbols: ['/æ/', '/ɑː/', '/iː/ vs /ɪ/', '/oʊ/'],
    whyItMatters:
      'Vowel clarity separates clear American pronunciation from misunderstandings like "beach vs bitch", "live vs leave", and "cat vs cut". American vowels also love subtle mouth movement (diphthongs) rather than flat monophthongs.',
    mouthMechanics: {
      tongue: 'For /æ/ (cat, ask), push the front of the tongue low and forward behind bottom teeth. For /ɑː/ (hot, father), drop the tongue way down and back.',
      lipsAndJaw: 'Drop your jaw visibly for /æ/ and /ɑː/. For /oʊ/ (go, phone), start relaxed and round your lips into a small circle at the end.',
      airflow: 'Steady vocal resonance; sustain tense vowels (/iː/, /oʊ/, /eɪ/) slightly longer than lax vowels (/ɪ/, /ɛ/, /ʊ/).',
      indianSpeakerTip:
        'Many Indian speakers replace /oʊ/ ("go", "phone") with a flat pure "o", and merge /iː/ ("leave") with /ɪ/ ("live"). Always glide "go" into a tiny "w" shape at the end, and keep "live" short and relaxed!'
    },
    rules: [
      'Flat A /æ/: Used in cat, man, ask, fast, dance, half (unlike British "ahsk/fahst").',
      'Open AH /ɑː/: Used for short O (hot, stop, job, coffee) and "father"—drop the jaw like at the dentist.',
      'Tense /iː/ (smile slightly, longer: beat, leave) vs Lax /ɪ/ (completely relaxed face, shorter: bit, live).',
      'Diphthong /oʊ/ (go, home, show): Two-step sound ("oh-oo") where lips round tighter at the finish.'
    ],
    examples: [
      {
        word: 'ask',
        ipa: '/æsk/',
        naturalRespelling: 'aask',
        tip: 'Keep the vowel bright and forward—never say "ahsk".',
        sentence: 'Feel free to ask any question you want.'
      },
      {
        word: 'coffee',
        ipa: '/ˈkɑːfi/',
        naturalRespelling: 'KAH-fee',
        tip: 'Wide open jaw on "kah" (not tight rounded "kaw").',
        sentence: 'Let us grab a quick coffee downstairs.'
      },
      {
        word: 'focus',
        ipa: '/ˈfoʊkəs/',
        naturalRespelling: 'FOH-uh-kuhs',
        tip: 'Glide lips from relaxed O to a small W circle on "foh", then relax to schwa "-kuhs".',
        sentence: 'Let us focus on the top three priorities.'
      },
      {
        word: 'business',
        ipa: '/ˈbɪznəs/',
        naturalRespelling: 'BIZ-nuhs',
        tip: 'Relaxed short /ɪ/ on "biz", 2 syllables total.',
        sentence: 'Business picked up right after the holidays.'
      }
    ],
    minimalPairs: [
      {
        wordA: 'leave',
        ipaA: '/liːv/',
        wordB: 'live',
        ipaB: '/lɪv/',
        contrastNote: '"Leave" stretches with firm lips; "live" is quick with zero lip tension.'
      },
      {
        wordA: 'hat',
        ipaA: '/hæt/',
        wordB: 'hot',
        ipaB: '/hɑːt/',
        contrastNote: '"Hat" pulls jaw down + corners slightly wide; "hot" drops straight down in the back.'
      },
      {
        wordA: 'sell',
        ipaA: '/sɛl/',
        wordB: 'sale',
        ipaB: '/seɪl/',
        contrastNote: '"Sale" glides upward from "eh" toward "ee" before the L.'
      }
    ],
    shadowingDrills: [
      {
        phrase: 'Stop by the coffee shop on your way home.',
        connectedGuide: 'Stahp by thuh KAH-fee shahp ahn yer way hohm.',
        focus: 'Open jaw for "stop, coffee, shop, on"; round lips at the end of "home".'
      },
      {
        phrase: 'I still live near the beach where we used to meet.',
        connectedGuide: 'I still lihv neer thuh beech wher wee yoost tuh meet.',
        focus: 'Keep "still" and "live" short (/ɪ/); stretch "beach" and "meet" (/iː/).'
      }
    ]
  },
  {
    id: 'unit-5-th-and-vw',
    unitNumber: 5,
    title: 'Clean TH (/θ/, /ð/) & V vs W',
    subtitle: 'Fix the #1 consonant mix-ups for crystal-clear articulation',
    level: 'Core',
    durationMin: 8,
    keySymbols: ['/θ/', '/ð/', '/v/ vs /w/'],
    whyItMatters:
      'Replacing TH with /t/ or /d/ ("tink" instead of "think", "dis" instead of "this") and merging /v/ and /w/ ("wery" or "vine" vs "wine") are the most noticeable non-native habits—and surprisingly easy to fix once you feel the exact lip/tongue touchpoints.',
    mouthMechanics: {
      tongue: 'For TH (/θ/ and /ð/), place just the tip of your tongue gently between your top and bottom front teeth. Never press behind the teeth!',
      lipsAndJaw: 'For V, gently touch your top front teeth to your bottom lip. For W, push lips into a tight small circle ("oo") with ZERO teeth contact!',
      airflow: 'Unvoiced /θ/ (think, three) uses pure air hiss. Voiced /ð/ (this, that) adds throat vibration. Both /v/ and /w/ are continuous—never pop /v/ like a B.',
      indianSpeakerTip:
        'Indian languages often have dental /t̪/ and /d̪/ (थ/द) and a single /ʋ/ sound between V and W. Practice biting the bottom lip softly for V ("very") and kissing/whistling shape for W ("water, website").'
    },
    rules: [
      'Unvoiced TH /θ/: No throat vibration—just blow air past the tongue tip (think, thank, three, health, both).',
      'Voiced TH /ð/: Feel your throat buzz on your fingers (this, that, they, other, weather).',
      'V = Teeth + Lip (video, very, five, have). Never let lips separate without teeth touch.',
      'W = Tight Lip Circle, NO Teeth (work, week, website, away).'
    ],
    examples: [
      {
        word: 'think',
        ipa: '/θɪŋk/',
        naturalRespelling: 'th(air)-ink',
        tip: 'Stick tongue tip 2mm between teeth, blow soft air first, then pull back for "-ink".',
        sentence: 'I think we should double-check the numbers.'
      },
      {
        word: 'weather',
        ipa: '/ˈwɛðər/',
        naturalRespelling: 'WEH-ther',
        tip: 'Combines tight-lip W at the start with voiced buzzed TH in the middle!',
        sentence: 'The weather in Austin has been awesome lately.'
      },
      {
        word: 'very',
        ipa: '/ˈvɛri/',
        naturalRespelling: 'VEH-ree',
        tip: 'Top teeth must touch bottom lip before you voice it.',
        sentence: 'That was a very helpful explanation.'
      },
      {
        word: 'website',
        ipa: '/ˈwɛbsaɪt/',
        naturalRespelling: 'WEB-site',
        tip: 'Round lips like you are about to whistle—zero teeth touching your lower lip.',
        sentence: 'The new website loads super fast on mobile.'
      }
    ],
    minimalPairs: [
      {
        wordA: 'vine',
        ipaA: '/vaɪn/',
        wordB: 'wine',
        ipaB: '/waɪn/',
        contrastNote: 'Teeth on lip for "vine" vs rounded lips for "wine".'
      },
      {
        wordA: 'vest',
        ipaA: '/vɛst/',
        wordB: 'west',
        ipaB: '/wɛst/',
        contrastNote: 'Hold the /v/ buzz for 2 seconds before saying "-est" to train muscle memory.'
      },
      {
        wordA: 'three',
        ipaA: '/θriː/',
        wordB: 'tree',
        ipaB: '/triː/',
        contrastNote: 'Air flows continuously on "three"; air stops completely before "tree".'
      }
    ],
    shadowingDrills: [
      {
        phrase: 'We visited thirty-three vibrant venues this week.',
        connectedGuide: 'Wee VI-zi-tid ther-dee-three VY-bruhnt VEN-yooz this week.',
        focus: 'Alternate sharply between round W, teeth-on-lip V, and tongue-between-teeth TH.'
      },
      {
        phrase: 'Whether the weather is warm or cold, we will walk.',
        connectedGuide: 'WEH-ther thuh WEH-ther iz warm er kohld, weel wahk.',
        focus: 'Keep W lips rounded and /ð/ smoothly voiced.'
      }
    ]
  },
  {
    id: 'unit-6-connected-speech',
    unitNumber: 6,
    title: 'Connected Speech, Linking & Intonation',
    subtitle: 'Sound fluent by linking words seamlessly like native speakers',
    level: 'Fluency',
    durationMin: 10,
    keySymbols: ['C‿V link', 'gonna/wanna', '↗↘ pitch'],
    whyItMatters:
      'Even with great individual sounds, pausing between every word sounds robotic. Native Americans glue words together using Consonant-to-Vowel linking, natural contractions, and expressive pitch rises and falls.',
    mouthMechanics: {
      tongue: 'Anticipate the next word while finishing the current one—let final consonants jump onto the next vowel.',
      lipsAndJaw: 'Stay relaxed; do not reset your mouth to neutral between words in a thought group.',
      airflow: 'Speak an entire short phrase on one continuous breath stream ("thought group").',
      indianSpeakerTip:
        'Avoid stressing every word equally or ending yes/no questions on a flat tone. Yes/no questions usually step UP in pitch at the end; Wh-questions (What, Where, Why) usually step DOWN.'
    },
    rules: [
      'Consonant + Vowel Linking: "turn it off" sounds like "tur-ni-doff", "pick it up" → "pi-ki-dup".',
      'Same/Similar Consonant Blending: "black coffee" → hold the K once ("blac-koffee"), "need to" → "needa".',
      'Natural Reductions: "going to" → "gonna", "want to" → "wanna", "got to" → "gotta", "did you" → "didja".',
      'Intonation: Wh-questions fall at the end (Where do you LIVE↘?); Yes/No questions rise (Do you live HERE↗?).'
    ],
    examples: [
      {
        word: 'turn it off',
        ipa: '/ˈtɝːn ɪɾ ˈɔːf/',
        naturalRespelling: 'tur-ni-DOFF',
        tip: 'Move the N onto "it", flap the T onto "off"—one smooth 3-syllable rhythm.',
        sentence: 'Can you turn it off before we leave?'
      },
      {
        word: 'kind of',
        ipa: '/ˈkaɪndə/',
        naturalRespelling: 'KINE-duh',
        tip: 'Used constantly in American conversation to soften statements ("kind of tired").',
        sentence: 'I am kind of tired after that long drive.'
      },
      {
        word: 'what did you do',
        ipa: '/ˈwʌdʒə duː/',
        naturalRespelling: 'WUH-juh doo',
        tip: 'In fast casual speech, "did you" blends into a soft "juh".',
        sentence: 'What did you do over the weekend?'
      },
      {
        word: 'out of town',
        ipa: '/ˈaʊɾə ˈtaʊn/',
        naturalRespelling: 'OW-duh town',
        tip: 'Flap T + schwa turns "out of" into "ow-duh".',
        sentence: 'She is out of town until Thursday morning.'
      }
    ],
    minimalPairs: [
      {
        wordA: 'ice cream',
        ipaA: '/ˈaɪs kriːm/',
        wordB: 'I scream',
        ipaB: '/aɪ ˈskriːm/',
        contrastNote: 'Both share the exact same sounds—only the rhythm/word boundary cue differs!'
      },
      {
        wordA: 'Where are you going? ↘',
        ipaA: 'Wh-question',
        wordB: 'Are you going now? ↗',
        ipaB: 'Yes/No question',
        contrastNote: 'Pitch drops on "going" in Wh-questions and rises on "now" in Yes/No questions.'
      }
    ],
    shadowingDrills: [
      {
        phrase: 'I am going to grab a bite to eat—want to come?',
        connectedGuide: 'I’m gun-nuh gra-buh bite tuh eet—wah-nuh kum↗?',
        focus: 'Link "grab a", use natural "gonna/wanna", and lift pitch on "come?".'
      },
      {
        phrase: 'Let me know when you get a chance to look it over.',
        connectedGuide: 'Leh-mee know when-yuh ge-duh chance tuh loo-ki-DO-ver.',
        focus: 'Blend "let me", flap "get a", and link "look it over".'
      }
    ]
  }
];
