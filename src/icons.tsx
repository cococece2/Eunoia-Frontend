import { Fragment, useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import AnchorImg from './imports/Anchor.png'
import BellImg from './imports/Bell.png'
import BlueHeartImg from './imports/BlueHeart.png'
import BoatImg from './imports/Boat.png'
import BookStackImg from './imports/BookStack.png'
import CautionImg from './imports/Caution.png'
import chatbubbleImg from './imports/chatbubble.png'
import CompassImg from './imports/Compass.png'
import CuteWaveImg from './imports/CuteWave.png'
import dolphinImg from './imports/dolphin.png'
import FlowerImg from './imports/Flower.png'
import GlobalImg from './imports/Global.png'
import HeartletterImg from './imports/Heartletter.png'
import InfoImg from './imports/Info.png'
import JournalImg from './imports/Journal.png'
import LetterImg from './imports/Letter.png'
import LightningImg from './imports/Lightning.png'
import LockImg from './imports/Lock.png'
import MapImg from './imports/Map.png'
import OctopusImg from './imports/Octopus.png'
import PartyImg from './imports/Party.png'
import PawImg from './imports/Paw.png'
import PhoneImg from './imports/Phone.png'
import PlantImg from './imports/Plant.png'
import seashellImg from './imports/seashell.png'
import ShimmerImg from './imports/Shimmer.png'
import SirenImg from './imports/Siren.png'
import StarImg from './imports/Star.png'
import starfishImg from './imports/starfish.png'
import SunImg from './imports/Sun.png'
import SunsetImg from './imports/Sunset.png'
import TeaImg from './imports/Tea.png'
import TelescopeImg from './imports/Telescope.png'
import TextImg from './imports/Text.png'
import ThoughtImg from './imports/Thought.png'
import turtleImg from './imports/turtle.png'
import Wave2Img from './imports/Wave2.png'
import coralImg from './imports/coral.png'
import TrophyImg from './imports/Trophy.png'
import LanternImg from './imports/Lantern.png'

// ── Pictures instead of emojis ───────────────────────────────────────────────
// <Icon name="anchor" /> shows one of the pictures from src/imports, trimmed of its empty margin and sized to sit
// neatly beside text (1.2 × the text size by default). <Emo>text</Emo> turns any emoji inside a piece of text
// into the matching picture, so translated sentences keep working without changes.
// To change which picture an emoji uses, edit EMOJI_PICTURE below.

type Pic = { src: string; w: number; h: number; box: [number, number, number, number] }

const PICS: Record<string, Pic> = {
  trophy: { src: TrophyImg, w: 502, h: 274, box: [172, 38, 329, 236] },
  anchor: { src: AnchorImg, w: 498, h: 272, box: [165, 31, 332, 240] },
  bell: { src: BellImg, w: 537, h: 293, box: [174, 40, 362, 253] },
  blueHeart: { src: BlueHeartImg, w: 502, h: 274, box: [159, 57, 342, 217] },
  boat: { src: BoatImg, w: 502, h: 274, box: [160, 49, 341, 223] },
  bookStack: { src: BookStackImg, w: 435, h: 237, box: [80, 36, 355, 203] },
  caution: { src: CautionImg, w: 403, h: 220, box: [84, 0, 319, 219] },
  chatBubble: { src: chatbubbleImg, w: 537, h: 293, box: [187, 78, 349, 215] },
  compass: { src: CompassImg, w: 537, h: 293, box: [138, 14, 398, 279] },
  cuteWave: { src: CuteWaveImg, w: 439, h: 240, box: [96, 39, 335, 198] },
  dolphin: { src: dolphinImg, w: 537, h: 293, box: [175, 59, 361, 237] },
  flower: { src: FlowerImg, w: 425, h: 232, box: [131, 25, 293, 206] },
  global: { src: GlobalImg, w: 537, h: 293, box: [142, 17, 395, 276] },
  heartLetter: { src: HeartletterImg, w: 311, h: 266, box: [26, 34, 290, 228] },
  info: { src: InfoImg, w: 502, h: 274, box: [145, 30, 356, 244] },
  journal: { src: JournalImg, w: 469, h: 256, box: [62, 11, 406, 256] },
  letter: { src: LetterImg, w: 537, h: 293, box: [160, 58, 376, 233] },
  lightning: { src: LightningImg, w: 502, h: 274, box: [181, 36, 328, 241] },
  lock: { src: LockImg, w: 502, h: 274, box: [179, 39, 322, 235] },
  map: { src: MapImg, w: 537, h: 293, box: [150, 53, 386, 244] },
  octopus: { src: OctopusImg, w: 251, h: 293, box: [24, 52, 226, 241] },
  party: { src: PartyImg, w: 502, h: 274, box: [166, 39, 347, 242] },
  paw: { src: PawImg, w: 502, h: 274, box: [143, 44, 358, 234] },
  phone: { src: PhoneImg, w: 537, h: 293, box: [216, 51, 320, 243] },
  plant: { src: PlantImg, w: 502, h: 274, box: [162, 31, 339, 249] },
  seashell: { src: seashellImg, w: 502, h: 274, box: [148, 40, 355, 235] },
  shimmer: { src: ShimmerImg, w: 502, h: 274, box: [175, 65, 325, 210] },
  siren: { src: SirenImg, w: 502, h: 274, box: [162, 35, 339, 247] },
  star: { src: StarImg, w: 502, h: 274, box: [162, 49, 339, 223] },
  starfish: { src: starfishImg, w: 502, h: 274, box: [164, 50, 338, 218] },
  sun: { src: SunImg, w: 537, h: 293, box: [156, 36, 380, 258] },
  sunset: { src: SunsetImg, w: 502, h: 274, box: [166, 49, 335, 225] },
  tea: { src: TeaImg, w: 537, h: 293, box: [172, 36, 373, 251] },
  telescope: { src: TelescopeImg, w: 537, h: 293, box: [154, 36, 383, 261] },
  text: { src: TextImg, w: 502, h: 274, box: [178, 60, 323, 216] },
  thought: { src: ThoughtImg, w: 502, h: 274, box: [142, 35, 360, 243] },
  turtle: { src: turtleImg, w: 412, h: 225, box: [71, 44, 342, 187] },
  wave2: { src: Wave2Img, w: 502, h: 274, box: [152, 44, 349, 229] },
  coral: { src: coralImg, w: 502, h: 274, box: [135, 30, 366, 245] },
  lantern: { src: LanternImg, w: 502, h: 274, box: [191, 13, 311, 260] },
}

// Small drawn faces for the mood picker (there are no face pictures in src/imports).
const FACES: Record<string, { color: string; eyes: 'dot' | 'closed' | 'angry'; mouth: string }> = {
  happy:   { color: '#f3d36b', eyes: 'dot',    mouth: 'M7 14 Q12 19 17 14' },
  calm:    { color: '#a9d6cf', eyes: 'closed', mouth: 'M8 15 Q12 17.5 16 15' },
  neutral: { color: '#d9d3c4', eyes: 'dot',    mouth: 'M8 15.5 L16 15.5' },
  sad:     { color: '#a9c4e0', eyes: 'dot',    mouth: 'M8 17 Q12 12.5 16 17' },
  worried: { color: '#f0c79a', eyes: 'dot',    mouth: 'M8 16.5 Q10 14.5 12 16.5 Q14 18.5 16 16.5' },
  angry:   { color: '#eaa59a', eyes: 'angry',  mouth: 'M8 17 Q12 13.5 16 17' },
}

// Each emoji (without its invisible variation marker) and the picture that replaces it.
const EMOJI_PICTURE: Record<string, string> = {
  '👋': 'cuteWave', '🌊': 'wave2', '⚓': 'anchor', '🎉': 'party', '🌅': 'sunset', '🌞': 'sun',
  '💙': 'blueHeart', '💜': 'blueHeart', '💛': 'blueHeart', '🫶': 'blueHeart', '🫂': 'blueHeart', '♡': 'blueHeart', '❤': 'blueHeart',
  '🔒': 'lock', '💌': 'heartLetter', '🍾': 'heartLetter', '✉': 'letter', '🔔': 'bell', '💬': 'chatBubble', '🏷': 'text',
  '📸': 'phone', '🧭': 'compass', '🌧': 'lightning', '⛈': 'lightning', '⚡': 'lightning',
  '🐚': 'seashell', '🐬': 'dolphin', '🐢': 'turtle', '🐙': 'octopus', '🪸': 'coral', '⭐': 'star', '🌙': 'telescope', '🔭': 'telescope',
  '🎨': 'flower', '📚': 'bookStack', '🌱': 'plant', '🐾': 'paw', '☕': 'tea', '⛵': 'boat',
  '📌': 'info', '🙈': 'caution', '⚠': 'caution', '🚩': 'siren', '⏳': 'thought',
  '🌐': 'global', '📖': 'journal', '✍': 'journal', '🗓': 'map', '🎲': 'shimmer', '✦': 'shimmer',
  '😊': 'face:happy', '😌': 'face:calm', '😐': 'face:neutral', '😔': 'face:sad', '😟': 'face:worried', '😠': 'face:angry',
}

const strip = (s: string) => s.replace(/[\uFE0E\uFE0F]/g, '')
const EMOJI_RE = new RegExp(
  '(' + Object.keys(EMOJI_PICTURE).sort((a, b) => b.length - a.length).map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')[\\uFE0E\\uFE0F]?',
  'g',
)

/** True if this emoji has a picture. */
export const hasPicture = (emoji: string) => !!EMOJI_PICTURE[strip(emoji)]

type IconProps = {
  /** a picture name from PICS, or an emoji (🌊), which is looked up in EMOJI_PICTURE */
  name: string
  /** height in pixels. If you leave this out the icon is 1.2 × the surrounding text size */
  size?: number
  /** height in "em" (a multiple of the text size). Used when size is not given */
  em?: number
  label?: string
  style?: CSSProperties
}

export function Icon({ name, size, em = 1.2, label, style }: IconProps) {
  const key = PICS[name] || name.startsWith('face:') ? name : EMOJI_PICTURE[strip(name)]
  const unit = size !== undefined ? 'px' : 'em'
  const H = size !== undefined ? size : em
  const common: CSSProperties = { display: 'inline-block', flexShrink: 0, verticalAlign: '-0.24em', lineHeight: 0, margin: '0 0.08em', ...style }
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true }

  if (key && key.startsWith('face:')) {
    const f = FACES[key.slice(5)]
    return (
      <span {...a11y} style={{ ...common, width: `${H}${unit}`, height: `${H}${unit}` }}>
        <svg viewBox="0 0 24 24" width="100%" height="100%">
          <circle cx="12" cy="12" r="10.5" fill={f.color} stroke="rgba(60,50,40,.28)" strokeWidth="1" />
          {f.eyes === 'dot' && <><circle cx="8.6" cy="10" r="1.3" fill="#4a3f36" /><circle cx="15.4" cy="10" r="1.3" fill="#4a3f36" /></>}
          {f.eyes === 'closed' && <><path d="M7 10 Q8.7 8.6 10.4 10" stroke="#4a3f36" strokeWidth="1.3" fill="none" strokeLinecap="round" /><path d="M13.6 10 Q15.3 8.6 17 10" stroke="#4a3f36" strokeWidth="1.3" fill="none" strokeLinecap="round" /></>}
          {f.eyes === 'angry' && <><path d="M6.8 7.6 L10.6 9.4" stroke="#4a3f36" strokeWidth="1.3" strokeLinecap="round" /><path d="M17.2 7.6 L13.4 9.4" stroke="#4a3f36" strokeWidth="1.3" strokeLinecap="round" /><circle cx="8.8" cy="11" r="1.1" fill="#4a3f36" /><circle cx="15.2" cy="11" r="1.1" fill="#4a3f36" /></>}
          <path d={f.mouth} stroke="#4a3f36" strokeWidth="1.3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    )
  }

  const p = key ? PICS[key] : undefined
  if (!p) return null
  const [l, t, r, b] = p.box
  const bw = r - l, bh = b - t
  // Wide pictures are allowed to be a little wider than tall, but never huge.
  const boxW = Math.min(bw / bh, 1.4)
  const k = Math.min(boxW / bw, 1 / bh)           // image pixels → height units
  const left = (boxW - bw * k) / 2 - l * k
  const top = (1 - bh * k) / 2 - t * k
  return (
    <span {...a11y} style={{ ...common, position: 'relative', overflow: 'hidden', width: `${boxW * H}${unit}`, height: `${H}${unit}` }}>
      <img src={p.src} alt="" draggable={false} style={{ position: 'absolute', maxWidth: 'none', width: `${p.w * k * H}${unit}`, height: `${p.h * k * H}${unit}`, left: `${left * H}${unit}`, top: `${top * H}${unit}` }} />
    </span>
  )
}

/** Shows text, with every emoji in it swapped for its picture. Emojis with no picture are left as they are. */
export function Emo({ children, em }: { children?: ReactNode; em?: number }) {
  if (typeof children !== 'string') return <>{children}</>
  const out: ReactNode[] = []
  let last = 0
  for (const m of children.matchAll(EMOJI_RE)) {
    const i = m.index ?? 0
    if (i > last) out.push(children.slice(last, i))
    out.push(<Icon key={i} name={m[1]} em={em} />)
    last = i + m[0].length
  }
  if (!out.length) return <>{children}</>
  if (last < children.length) out.push(children.slice(last))
  return <>{out.map((n, i) => <Fragment key={i}>{n}</Fragment>)}</>
}

// ── TrimImg: shows any picture cropped to its drawing (no transparent padding) at a given height ──
// The crop is worked out once in the browser and remembered, so it works for any imported picture.
const trimCache = new Map<string, { url: string; ratio: number }>()
export function TrimImg({ src, alt = '', h = 20, style }: { src: string; alt?: string; h?: number; style?: CSSProperties }) {
  const [res, setRes] = useState(trimCache.get(src))
  useEffect(() => {
    if (trimCache.has(src)) { setRes(trimCache.get(src)); return }
    let live = true
    const img = new Image()
    img.onload = () => {
      try {
        const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight
        const g = c.getContext('2d')!; g.drawImage(img, 0, 0)
        const d = g.getImageData(0, 0, c.width, c.height).data
        let l = c.width, t = c.height, r = 0, b = 0
        for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 20) { if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > b) b = y }
        if (r <= l || b <= t) throw new Error('empty')
        const w = r - l + 1, hh = b - t + 1
        const o = document.createElement('canvas'); o.width = w; o.height = hh
        o.getContext('2d')!.drawImage(c, l, t, w, hh, 0, 0, w, hh)
        const v = { url: o.toDataURL('image/png'), ratio: w / hh }
        trimCache.set(src, v); if (live) setRes(v)
      } catch { const v = { url: src, ratio: img.naturalWidth / img.naturalHeight }; trimCache.set(src, v); if (live) setRes(v) }
    }
    img.src = src
    return () => { live = false }
  }, [src])
  const ratio = Math.min(res?.ratio ?? 1, 1.6)
  return <img src={res?.url ?? src} alt={alt} style={{ height: h, width: h * ratio, objectFit: 'contain', verticalAlign: 'middle', flexShrink: 0, ...style }} />
}
