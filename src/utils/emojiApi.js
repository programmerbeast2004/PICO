import { STICKER_CATEGORIES } from './constants.js'

const EMOJIBASE_URL = 'https://cdn.jsdelivr.net/npm/emojibase-data@15/en/compact.json'

export const CUSTOM_CUTE_STICKERS = [
  // Coquette, Girly & Aesthetic
  { char: '🎀', label: 'ribbon bow coquette cute' },
  { char: '🩷', label: 'pastel pink heart cute' },
  { char: '🩰', label: 'ballet shoes coquette' },
  { char: '🦢', label: 'swan graceful cute' },
  { char: '🧸', label: 'teddy bear plushie' },
  { char: '🫧', label: 'bubbles dreamy' },
  { char: '💌', label: 'love letter' },
  { char: '🪞', label: 'mirror aesthetic' },
  { char: '🕯️', label: 'candle cozy' },
  { char: '🪽', label: 'angel wing' },
  { char: '👑', label: 'crown princess' },
  { char: '💍', label: 'diamond ring' },
  { char: '👛', label: 'pink purse bag' },
  { char: '💅', label: 'nail polish glam' },
  // Love & Sweet Moods
  { char: '💗', label: 'growing pink heart love' },
  { char: '💖', label: 'sparkling heart' },
  { char: '💘', label: 'cupid arrow heart' },
  { char: '💝', label: 'gift ribbon heart' },
  { char: '💞', label: 'revolving hearts' },
  { char: '💕', label: 'two pink hearts' },
  { char: '🤍', label: 'pure white heart' },
  { char: '🫶', label: 'heart hands pookie' },
  { char: '🥹', label: 'happy tears cute' },
  { char: '🥺', label: 'puppy eyes pleading cute' },
  { char: '👉👈', label: 'shy fingers cute' },
  { char: '🥰', label: 'smiling hearts love' },
  { char: '😚', label: 'sweet kiss face' },
  { char: '💋', label: 'kiss lips' },
  // Flora & Cute Critters
  { char: '🌸', label: 'cherry blossom sakura' },
  { char: '🌷', label: 'pink tulip flower' },
  { char: '🌺', label: 'hibiscus flower' },
  { char: '🪷', label: 'lotus flower' },
  { char: '🪻', label: 'lavender hyacinth flower' },
  { char: '🌼', label: 'daisy blossom' },
  { char: '🍀', label: 'four leaf clover luck' },
  { char: '🍄', label: 'cute mushroom' },
  { char: '🦋', label: 'butterfly' },
  { char: '🐰', label: 'bunny rabbit' },
  { char: '🐱', label: 'kitty cat' },
  { char: '🐻', label: 'teddy bear' },
  { char: '🐥', label: 'baby chick' },
  { char: '🐾', label: 'paw prints' },
  // Cafe & Sweet Treats
  { char: '🍓', label: 'strawberry sweet' },
  { char: '🍒', label: 'cherries' },
  { char: '🍑', label: 'peach' },
  { char: '🫐', label: 'blueberries' },
  { char: '🧋', label: 'boba bubble tea' },
  { char: '☕', label: 'coffee cafe' },
  { char: '🍵', label: 'matcha green tea' },
  { char: '🧁', label: 'cupcake' },
  { char: '🍰', label: 'shortcake' },
  { char: '🥐', label: 'croissant cafe' },
  { char: '🍡', label: 'dango mochi' },
  { char: '🍩', label: 'donut' },
  { char: '🍪', label: 'cookie' },
  { char: '🍦', label: 'ice cream' },
  { char: '🍭', label: 'lollipop candy' },
  // Dreamy Sky & Photobooth
  { char: '✨', label: 'sparkles magic' },
  { char: '🌟', label: 'glowing star' },
  { char: '💫', label: 'shooting star' },
  { char: '🌙', label: 'crescent moon' },
  { char: '☁️', label: 'fluffy cloud' },
  { char: '🌈', label: 'rainbow' },
  { char: '❄️', label: 'snowflake' },
  { char: '💎', label: 'diamond gem' },
  { char: '🪄', label: 'magic wand' },
  { char: '🪩', label: 'disco ball' },
  { char: '🎧', label: 'headphones music' },
  { char: '🎵', label: 'music note' },
  { char: '📷', label: 'camera photo' },
  { char: '🎞️', label: 'film strip' },
  // Lovely Symbols
  { char: '♡', label: 'outline heart cute' },
  { char: '✦', label: 'four point sparkle' },
  { char: '✧', label: 'white sparkle' },
  { char: '✿', label: 'cute flower symbol' },
  { char: '❀', label: 'outline flower symbol' },
  { char: '❥', label: 'floral heart' },
  { char: 'ღ', label: 'curly heart' },
].map(item => ({
  ...item,
  search: `${item.char} ${item.label}`.toLowerCase(),
}))

const CUTE_GROUP = {
  id: 'cute',
  label: 'PICO Cute Picks',
  shortLabel: 'Cute Picks',
  items: CUSTOM_CUTE_STICKERS,
}

export const KAOMOJI_STICKERS = [
  // Cats & Kitties (18)
  { char: '(=^･ω･^=)', label: 'cat kitty cute kaomoji' },
  { char: '(=^･ｪ･^=)', label: 'cat whiskers kaomoji' },
  { char: 'ฅ^•ﻌ•^ฅ', label: 'cat paws cute kaomoji' },
  { char: '(=｀ω´=)', label: 'sassy cat kaomoji' },
  { char: '(=ＴェＴ=)', label: 'crying cat kaomoji' },
  { char: '(=；ェ；=)', label: 'sad kitty kaomoji' },
  { char: '(=①ω①=)', label: 'wide eyes cat kaomoji' },
  { char: '(=・ω・=)', label: 'sweet cat kaomoji' },
  { char: '(=^･^=)', label: 'smiling cat kaomoji' },
  { char: '^._.^', label: 'mini cat face kaomoji' },
  { char: '/ᐠ｡ꞈ｡ᐟ\\', label: 'cute bunny cat kaomoji' },
  { char: '(^・ω・^ )', label: 'kitty cat kaomoji' },
  { char: '(=`ω´=)', label: 'angry cute cat kaomoji' },
  { char: '(=´∇｀=)', label: 'happy cat kaomoji' },
  { char: '(=^‥^=)', label: 'blinking cat kaomoji' },
  { char: '(*ΦωΦ*)', label: 'curious cat eyes kaomoji' },
  { char: '(^._.^)ﾉ', label: 'waving cat kaomoji' },
  { char: 'ฅ(•ㅅ•❀)ฅ', label: 'flower cat paws kaomoji' },

  // Bears, Bunnies & Critters (14)
  { char: 'ʕ•ᴥ•ʔ', label: 'teddy bear cute kaomoji' },
  { char: 'ʕっ•ᴥ•ʔっ', label: 'hugging bear kaomoji' },
  { char: 'ʕ •́؈•̀ ʔ', label: 'shy bear kaomoji' },
  { char: '(ᵔᴥᵔ)', label: 'happy puppy dog kaomoji' },
  { char: '▼・ᴥ・▼', label: 'puppy dog kaomoji' },
  { char: '∪･ω･∪', label: 'doggy kaomoji' },
  { char: '꒰ᐢ. .ᐢ꒱', label: 'bunny ears cute kaomoji' },
  { char: '(・⊝・)', label: 'chick bird kaomoji' },
  { char: '(•ө•)♡', label: 'bird heart kaomoji' },
  { char: '(￣(ｴ)￣)', label: 'bear chill kaomoji' },
  { char: 'ʕ·ᴥ·ʔ', label: 'little bear kaomoji' },
  { char: '(◉Θ◉)', label: 'owl bird kaomoji' },
  { char: '<コ:彡', label: 'squid ocean kaomoji' },
  { char: '(°ᴥ°)', label: 'little dog kaomoji' },

  // Happy, Sparkly & Wholesome (22)
  { char: '(◕‿◕✿)', label: 'flower happy smile kaomoji' },
  { char: '(✿◠‿◠)', label: 'cute flower smile kaomoji' },
  { char: '(ﾉ◕ヮ◕)ﾉ*:･ﾟ✧', label: 'sparkles magic yay kaomoji' },
  { char: '(☆▽☆)', label: 'starry eyes excited kaomoji' },
  { char: '(●\'◡\'●)', label: 'sweet smile kaomoji' },
  { char: '(≧◡≦)', label: 'super happy kaomoji' },
  { char: '(⌒‿⌒)', label: 'warm smile kaomoji' },
  { char: '(´｡• ᵕ •｡`)', label: 'soft blush smile kaomoji' },
  { char: '(◡‿◡✿)', label: 'peaceful flower kaomoji' },
  { char: '(*^▽^*)', label: 'cheerful smile kaomoji' },
  { char: '(o^▽^o)', label: 'joyful smile kaomoji' },
  { char: '(/^▽^)/', label: 'yay hands up kaomoji' },
  { char: '٩(◕‿◕｡)۶', label: 'celebrate yay kaomoji' },
  { char: '(o˘◡˘o)', label: 'content smile kaomoji' },
  { char: '(´▽｀)', label: 'relaxed smile kaomoji' },
  { char: '(*˘︶˘*)', label: 'blissful smile kaomoji' },
  { char: '(^◡^)', label: 'simple cute smile kaomoji' },
  { char: '(◠‿◠)', label: 'gentle smile kaomoji' },
  { char: '(✧ω✧)', label: 'sparkle eyes kaomoji' },
  { char: '(*°∀°)=3', label: 'excited gasp kaomoji' },
  { char: '(ﾉ´ヮ`)ﾉ*:･ﾟ✧', label: 'magic sparkles kaomoji' },
  { char: '✧٩(ˊωˋ*)و✧', label: 'sparkle cheer kaomoji' },

  // Love, Hugs, Shy & Kisses (22)
  { char: '(♡°▽°♡)', label: 'heart eyes love kaomoji' },
  { char: '(´,,•ω•,,)♡', label: 'shy blush heart kaomoji' },
  { char: '(｡♥‿♥｡)', label: 'in love hearts kaomoji' },
  { char: '(♥ω♥*)', label: 'love eyes kaomoji' },
  { char: '( ˘ ³˘)♥', label: 'kiss heart kaomoji' },
  { char: '(づ￣ ³￣)づ', label: 'hug kiss kaomoji' },
  { char: '(づ｡◕‿‿◕｡)づ', label: 'big hug kaomoji' },
  { char: '(っ◔◡◔)っ', label: 'sending hug kaomoji' },
  { char: '(つ✧ω✧)つ', label: 'sparkle hug kaomoji' },
  { char: '(つ≧▽≦)つ', label: 'happy hug kaomoji' },
  { char: '♡(ŐωŐ人)', label: 'thankful heart kaomoji' },
  { char: '(⁄ ⁄•⁄ω⁄•⁄ ⁄)', label: 'blushing shy kaomoji' },
  { char: '(*/ω＼*)', label: 'peeking shy kaomoji' },
  { char: '(๑>◡<๑)', label: 'excited blush kaomoji' },
  { char: '(｡•́︿•̀｡)', label: 'pouty cute sad kaomoji' },
  { char: '(´･ω･`)', label: 'puppy eyes kaomoji' },
  { char: '(っ˘̩╭╮˘̩)っ', label: 'want hug cry kaomoji' },
  { char: '♡u♡', label: 'heart eyes mini kaomoji' },
  { char: '(•͈⌔•͈⑅)', label: 'ribbon cute blush kaomoji' },
  { char: '(๑˃̵ᴗ˂̵)و', label: 'happy cute fist kaomoji' },
  { char: '(´ε｀ )♡', label: 'muah kiss heart kaomoji' },
  { char: '( ˶ˆ꒳ˆ˵ )', label: 'cozy blush kaomoji' },

  // Cool, Playful, Music & Sleepy (16)
  { char: '¯\\_(ツ)_/¯', label: 'shrug whatever kaomoji' },
  { char: '(ง •̀_•́)ง', label: 'fighting spirit kaomoji' },
  { char: '(•̀ᴗ•́)و', label: 'you got this kaomoji' },
  { char: '(¬‿¬)', label: 'smirk playful kaomoji' },
  { char: '(☞ﾟヮﾟ)☞', label: 'finger guns right kaomoji' },
  { char: '☜(ﾟヮﾟ☜)', label: 'finger guns left kaomoji' },
  { char: '(￣▽￣)ノ', label: 'wave bye hi kaomoji' },
  { char: '(－_－) zzZ', label: 'sleepy nap kaomoji' },
  { char: '(∪｡∪)｡｡｡zzZ', label: 'sleeping cozy kaomoji' },
  { char: '(⌐■_■)', label: 'cool sunglasses kaomoji' },
  { char: '♪(´ε｀ )', label: 'whistling music kaomoji' },
  { char: '(〜￣▽￣)〜', label: 'dancing vibe kaomoji' },
  { char: 'ヾ(⌐■_■)ノ♪', label: 'cool dancing music kaomoji' },
  { char: '(⊙_☉)', label: 'shocked surprised kaomoji' },
  { char: '(；一_一)', label: 'side eye unimpressed kaomoji' },
  { char: '(╯°□°）╯︵ ┻━┻', label: 'table flip kaomoji' },

  // Cute Symbols & Aesthetic Text Accents (14)
  { char: '♡', label: 'heart outline symbol' },
  { char: '♥', label: 'solid heart symbol' },
  { char: '✦', label: 'sparkle star symbol' },
  { char: '✧', label: 'white sparkle symbol' },
  { char: '✿', label: 'flower symbol' },
  { char: '❀', label: 'outline flower symbol' },
  { char: '❥', label: 'floral heart symbol' },
  { char: 'ღ', label: 'curly heart symbol' },
  { char: '𐙚', label: 'coquette bow symbol' },
  { char: 'xoxo', label: 'xoxo text' },
  { char: 'luv u', label: 'luv u text' },
  { char: 'bestie', label: 'bestie text' },
  { char: 'cute!', label: 'cute text' },
  { char: 'pico ♡', label: 'pico heart text' },
].map(item => ({
  ...item,
  search: `${item.char} ${item.label}`.toLowerCase(),
}))

const KAOMOJI_GROUP = {
  id: 'kaomoji',
  label: 'Cute Text & Kaomoji',
  shortLabel: 'Kaomoji',
  items: KAOMOJI_STICKERS,
}

export const OFFICIAL_EMOJI_GROUPS = [
  { id: '0', label: 'Smileys & Emotion', shortLabel: 'Smileys' },
  { id: '1', label: 'People & Body', shortLabel: 'People' },
  { id: '3', label: 'Animals & Nature', shortLabel: 'Nature' },
  { id: '4', label: 'Food & Drink', shortLabel: 'Food & Cafe' },
  { id: '6', label: 'Activities', shortLabel: 'Activities' },
  { id: '5', label: 'Travel & Places', shortLabel: 'Travel' },
  { id: '7', label: 'Objects', shortLabel: 'Objects' },
]

let cachedEmojiData = null
let inflightRequest = null

function buildFallbackData() {
  const byGroup = {
    '0': STICKER_CATEGORIES.find(c => c.id === 'moods')?.items || [],
    '3': STICKER_CATEGORIES.find(c => c.id === 'nature')?.items || [],
    '4': STICKER_CATEGORIES.find(c => c.id === 'cafe')?.items || [],
    '7': STICKER_CATEGORIES.find(c => c.id === 'aesthetic')?.items || [],
    '8': [
      ...(STICKER_CATEGORIES.find(c => c.id === 'hearts')?.items || []),
      ...(STICKER_CATEGORIES.find(c => c.id === 'sparkles')?.items || []),
    ],
  }
  const groups = [
    CUTE_GROUP,
    ...OFFICIAL_EMOJI_GROUPS.map(g => ({
      ...g,
      items: (byGroup[g.id] || []).map(item => ({
        char: item.char,
        label: item.label || item.char,
        search: `${item.char} ${item.label || ''}`.toLowerCase(),
      })),
    })).filter(g => g.items.length > 0),
    KAOMOJI_GROUP,
  ]

  const allItems = groups.flatMap(g => g.items)
  return { groups, allItems, isFallback: true }
}

export async function loadOfficialEmojis() {
  if (cachedEmojiData && !cachedEmojiData.isFallback) {
    return cachedEmojiData
  }
  if (inflightRequest) {
    return inflightRequest
  }

  inflightRequest = fetch(EMOJIBASE_URL)
    .then(res => {
      if (!res.ok) throw new Error(`Emoji API HTTP ${res.status}`)
      return res.json()
    })
    .then(raw => {
      const grouped = new Map(OFFICIAL_EMOJI_GROUPS.map(g => [g.id, []]))

      for (const entry of raw) {
        if (!entry || !entry.unicode) continue
        if (entry.group === undefined || entry.group === 2) continue
        const bucket = grouped.get(String(entry.group))
        if (!bucket) continue
        bucket.push({
          char: entry.unicode,
          label: entry.label || entry.unicode,
          order: entry.order ?? 99999,
          search: `${entry.label || ''} ${(entry.tags || []).join(' ')}`.toLowerCase(),
        })
      }

      const groups = [
        CUTE_GROUP,
        ...OFFICIAL_EMOJI_GROUPS.map(g => {
          const items = (grouped.get(g.id) || []).sort((a, b) => a.order - b.order)
          return { ...g, items }
        }).filter(g => g.items.length > 0),
        KAOMOJI_GROUP,
      ]

      const allItems = groups.flatMap(g => g.items)
      cachedEmojiData = { groups, allItems, isFallback: false }
      return cachedEmojiData
    })
    .catch(() => buildFallbackData())
    .finally(() => {
      inflightRequest = null
    })

  return inflightRequest
}
