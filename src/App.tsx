import { useState, useEffect, useRef, useCallback, useMemo, isValidElement, cloneElement, type ReactNode, type ReactElement, type CSSProperties } from 'react'
import EiffelTower from './imports/Tower.png';
import Kyoto from './imports/CherryBlossom.png';
import { Icon, Emo, TrimImg } from './icons'
import { Reveal, Card, Enter } from './motion'
import Santorini from './imports/Santorini.png'
import Bali from './imports/Flower.png';
import Canada from './imports/Canada.png';
import MachuPicchu from './imports/MachuPichu.png';
import Maldives from './imports/Shell.png'
import Hawaii from './imports/Hawaii.png'
import Rome from './imports/Rome.png'
import Antarctica from './imports/PolarBear.png'
import Wave from './imports/Wave.png'
import Sun from './imports/Sun.png'
import Anchor from './imports/Anchor.png'
import ChatBubble from './imports/chatbubble.png'
import Leaf from './imports/Leaf.png'
import Bucket from './imports/Bucket.png'
import Compass from './imports/Compass.png'
import Wheel from './imports/wheel.png'
import Hat from './imports/Hat.png'
import Coral from './imports/coral.png'
import Dolphin from './imports/dolphin.png'
import Pearl from './imports/pearl.png'
import Phone from './imports/Phone.png'
import SeaShell from './imports/seashell.png'
import Starfish from './imports/starfish.png'
import Trident from './imports/trident.png'
import Turtle from './imports/turtle.png'
import Telescope from './imports/Telescope.png'
import Cat from './imports/Cat.png'
import Dog from './imports/Dog.png'
import Octopus from './imports/Octopus.png'
import Book from './imports/Book.png'
import BookStack from './imports/BookStack.png'
import Star from './imports/Star.png'
import Couch from './imports/Couch.png'
import CuteWave from './imports/CuteWave.png'
import Tea from './imports/Tea.png'
import Map from './imports/Map.png'
import Lantern from './imports/Lantern.png'
import Plant from './imports/Plant.png'
import Lights from './imports/Lights.png'
import OpenBook from './imports/OpenBook.png'
import BlueHeart from './imports/BlueHeart.png'
import MagnifyingGlass from './imports/MagnifyingGlass.png'
import Boat from './imports/Boat.png'
import Shimmer from './imports/Shimmer.png'
import Wave2 from './imports/Wave2.png'
import Lock from './imports/Lock.png'
import AnchorImage from './imports/AnchorImage.png'
import SeaweedImage from './imports/seaweed.png'
import Party from './imports/Party.png'
import Sunset from './imports/Sunset.png'
import Flashlight from './imports/Flashlight.png'
import SOS from './imports/SOS.png'
import Floaty from './imports/Floaty.png'
import Siren from './imports/Siren.png'
import Rainbow from './imports/Rainbow.png'
import Caution from './imports/Caution.png'
import Info from './imports/Info.png'
import Paw from './imports/Paw.png'
import Thought from './imports/Thought.png'
import OldPhone from './imports/OldPhone.png'
import Text from './imports/Text.png'
import { useAuth, todayKey, type SailLook } from './useAuth'
import { useUserLetters, WriteLetterButton } from './UserLetters'
import { AnnouncementBanner, useHearts, HeartButton, FamilyGuide, InfoModals, openInfo, type Hearts } from './Extras'
import { pickDaily, useDailyExtras, type Quest } from './dailyQuests'
import AuthPage from './AuthPage'
import { AgeConfirm } from './age'
import AccountPanel from './AccountPanel'
import Nav from './Nav'
import RecoveryCodeModal from './RecoveryCodeModal'
import AdminPage from './AdminPage'
import { Drift, HeroFade, ScrollBoat, Intro, useSiteFx, Odometer, NumText, mark, burstConfetti, FloatingGallery } from './fx'
import { supabase } from './lib/supabase'
import { VoyagePanel, VoyageMap } from './Voyage'
import { routeInfo, NM_PER_XP, daysAtSteadyPace } from './sailing'
import Arrival from './Arrival'
import CrewRooms from './CrewRooms'
import WelcomeSection from './WelcomeSection'
import GumballMachine from './GumballMachine'
import { ReflectionModal, JournalButton, saveReflection } from './Journal'
import Notebook from './Notebook'
import CommentBox from './CommentBox'
import { promptFor } from './questPrompts'
import { useI18n } from './i18n'
import { HELPLINES } from './i18n/helplines'

// The three little pictures above the stats. Same size and centered, so the cards line up.
const STAT_ICON: CSSProperties = { width: 100, height: 100, objectFit: 'cover', display: 'block' }

// Draws a picture at a steady size: finds the artwork inside its canvas, centers it, and scales it to fit the box.
function ArtIcon({ src, alt, canvas, bbox, size }: { src: string; alt: string; canvas: [number, number]; bbox: [number, number, number, number]; size: number }) {
  const [cw, ch] = canvas
  const [l, t, r, b] = bbox
  const k = (size * 0.92) / Math.max(r - l, b - t)
  return (
    <span style={{ position: 'relative', display: 'inline-block', width: size, height: size, flexShrink: 0, overflow: 'hidden' }}>
      <img src={src} alt={alt} style={{ position: 'absolute', maxWidth: 'none', width: cw * k, height: ch * k, left: size / 2 - ((l + r) / 2) * k, top: size / 2 - ((t + b) / 2) * k }} />
    </span>
  )
}
// Lets one icon be shown at different sizes (big in the picker, smaller in the unlocked list).
function withSize(el: ReactNode, px: number): ReactNode {
  return isValidElement(el) && el.type === ArtIcon ? cloneElement(el as ReactElement<{ size: number }>, { size: px }) : el
}

// Shrinks a destination picture (the flag) to a small icon, for tight spots like the top bar.
function SmallFlag({ flag, size, fit = 'contain' }: { flag: ReactNode; size: number; fit?: 'contain' | 'cover' }) {
  if (!isValidElement(flag)) return <>{flag}</>
  const style: CSSProperties = { width: size, height: size, objectFit: fit, verticalAlign: 'middle' }
  return cloneElement(flag as ReactElement<{ style?: CSSProperties }>, { style })
}




const DEST_BOX: Record<string,[number,number,number,number,number,number]> = {
  paris:[377,206,139,17,238,189], kyoto:[380,208,111,38,270,170], santorini:[453,247,126,39,327,209],
  bali:[425,232,131,25,293,206], canada:[431,235,153,16,277,219], maldives:[402,220,120,42,282,178],
  machupicchu:[486,265,112,40,365,226], hawaii:[338,185,89,16,249,168], rome:[407,222,112,35,294,185],
  antarctica:[425,232,138,33,287,206],
}
// Draws a destination picture cropped to its drawing (no empty padding) and scaled to fill the slot.
function DestPic({ id, flag, maxW = 92, maxH = 76 }: { id: string; flag: ReactNode; maxW?: number; maxH?: number }) {
  const b = DEST_BOX[id]
  if (!b || !isValidElement(flag)) return <SmallFlag flag={flag} size={maxH} fit="contain"/>
  const [w, h, l, t, r, bt] = b
  const bw = r - l, bh = bt - t
  const k = Math.min(maxW / bw, maxH / bh)
  const src = (flag as ReactElement<{ src: string; alt?: string }>).props
  return (
    <span role="img" aria-label={src.alt || id} style={{ display: 'block', position: 'relative', width: bw * k, height: bh * k, overflow: 'hidden' }}>
      <img src={src.src} alt="" style={{ position: 'absolute', maxWidth: 'none', width: w * k, height: h * k, left: -l * k, top: -t * k }}/>
    </span>
  )
}

// ── Constants ─────────────────────────────────────────────────────────────────

const DESTINATIONS = [
  { id:'paris',       label:'Paris',        flag:<img src={EiffelTower} alt="Eiffel Tower" />, lon:2.35, lat:48.86,  tagline:'The City of Light that turns everyday moments into magic',    color:'#e8ecf2', accent:'#7a8fa8', seas:'North Atlantic', vibe:'Cafés and golden light' },
  { id:'kyoto',       label:'Kyoto',        flag:<img src={Kyoto} alt="Kyoto"  />, lon:135.77, lat:35.01,  tagline:'Step into the timeless heart of Japan', color:'#f0ece8', accent:'#9a8070', seas:'Pacific Ocean', vibe:'Cherry blossoms & peace' },
  { id:'santorini',   label:'Santorini',    flag:<img src={Santorini} alt="Santorini" />, lon:25.43, lat:36.39,  tagline:'Where White cliffs meet an endless blue',         color:'#e4ecf4', accent:'#6a8aaa', seas:'Mediterranean', vibe:'Sunsets and open sky' },
  { id:'bali',        label:'Bali',         flag:<img src={Bali} alt="Bali" />, lon:115.26, lat:-8.51,  tagline:'Island of healing where nature restores',          color:'#e8f0ea', accent:'#6a9070', seas:'Indian Ocean', vibe:'Rice terraces & warmth' },
  { id:'canada',      label:'Canada',       flag:<img src={Canada} alt="Canada" />, lon:-94.17, lat:58.77,  tagline:'Where wild beauty meets warm hospitality',             color:'#eae8f2', accent:'#8080a8', seas:'Hudson Bay', vibe:'Northern lights & wild coasts' },
  { id:'maldives',    label:'Maldives',     flag:<img src={Maldives} alt='Maldives' />, lon:73.51, lat:4.18,   tagline:'Your private slice of a turquoise paradise',                 color:'#e2eef2', accent:'#5a8a98', seas:'Indian Ocean', vibe:'Turquoise & tranquility' },
  { id:'machupicchu', label:'Machu Picchu', flag:<img src={MachuPicchu} alt='Machu Picchu' />, lon:-72.55, lat:-13.16, tagline:'Above the clouds where you can see how far you have come',     color:'#eeeae0', accent:'#8a7a50', seas:'Pacific Ocean', vibe:'Mist, mountains & wonder' },
  { id:'hawaii',      label:'Hawaii',       flag:<img src={Hawaii} alt='Hawaii' />, lon:-157.83, lat:21.28, tagline:"Warm waves, green volcanoes and the spirit of aloha",     color:'#f0e8e8', accent:'#9a6868', seas:'Pacific Ocean', vibe:'Volcanoes & warm waves' },
  { id:'rome',        label:'Rome',         flag:<img src={Rome} alt='Rome' />, lon:12.5, lat:41.9, tagline:"Where ancient history meets timeless elegance",     color:'#f0e8e8', accent:'#9a6868', seas:'Mediterranean', vibe:'Ancient streets & gelato' },
  { id:'antarctica',  label:'Antarctica',   flag:<img src={Antarctica} alt='Antarctica' />, lon:-63.49, lat:-64.82, tagline:"Where the wisps of snow tickle your face",     color:'#f0e8e8', accent:'#9a6868', seas:'Southern Ocean', vibe:'Ice, silence & penguins' },
]

// ── Quest data ────────────────────────────────────────────────────────────────

const QUEST_CATS = [
  { id:'anchor', label:'Anchor Points',   icon: <img src={Anchor} alt="Anchor" style={{ width: '60px', height: '30px', verticalAlign: 'middle' }} />, color:'#7a9ab0', desc:'Ground yourself in the present.',
  quests:[{id:'a1',text:"Write 3 things your body did for you today",xp:20},{id:'a2',text:'Take 5 slow, deep breaths with your eyes closed',xp:10},{id:'a3',text:"Name one emotion you're feeling right now, without judgment",xp:15}] },
  { id:'wave',   label:'Wave Riders',      icon: <img src={Wave} alt="Wave" style={{ width: '70px', height: '30px', verticalAlign: 'middle' }} />,  color:'#6a8a9a', desc:'Ride the energy of being alive.',
    quests:[{id:'w1',text:'Move your body for 10 minutes: walk, stretch, dance',xp:25},{id:'w2',text:'Go outside and feel fresh air on your face',xp:15},{id:'w3',text:'Listen to a song that lifts your spirits',xp:10}] },
  { id:'crew',   label:'Crew Connection',  icon: <img src={ChatBubble} alt="ChatBubble" style={{ width: '60px', height: '30px', verticalAlign: 'middle' }} />, color:'#8a7a9a', desc:'No sailor sails alone.',
    quests:[{id:'c1',text:'Send one kind or honest message to someone you trust',xp:20},{id:'c2',text:'Read a survivor letter from the message bottles',xp:15},{id:'c3',text:"Post a message in the ship's crew chat",xp:15}] },
  { id:'nourish',label:'Nourishment Quest',  icon: <img src={Leaf} alt="Leaf" style={{ width: '60px', height: '30px', verticalAlign: 'middle' }} />, color:'#6a8a78', desc:'Gentle fuel for your voyage.',
    quests:[{id:'n1',text:'Have one full meal sitting down without distractions',xp:30},{id:'n2',text:'Have a drink you enjoy and notice how it feels',xp:15},{id:'n3',text:'Try something new to eat. Even one small bite counts',xp:25}] },
  { id:'harbor', label:'Calm Harbor', icon: <ArtIcon src={Lantern} alt="Lantern" canvas={[502,274]} bbox={[188,11,313,263]} size={30} />, color:'#7a86a8', desc:'A safe place to rest and soften.',
    quests:[{id:'h1',text:'Take a warm shower or wash your face slowly, and notice how it feels',xp:15},{id:'h2',text:'Put your phone away for a few minutes and do one calm thing',xp:15},{id:'h3',text:'Get into something cozy and rest, with no goals for the next few minutes',xp:10}] },
  { id:'treasure', label:'Treasure Hunt', icon: <ArtIcon src={Map} alt="Map" canvas={[537,293]} bbox={[148,51,388,246]} size={30} />, color:'#a08a5a', desc:'Find the small joys along the way.',
    quests:[{id:'t1',text:'Find one small thing today that makes you smile',xp:10},{id:'t2',text:'Look through photos or memories that make you feel warm',xp:15},{id:'t3',text:'Do something just for fun, with no point or goal',xp:20}] },
]
const ALL_QUESTS = QUEST_CATS.flatMap(c => c.quests)
// Levelling is slow on purpose: about 4,000 XP to reach Captain (roughly a month or two of steady daily use).
const RANK_AT = { mate: 1000, navigator: 2200, captain: 4000 }
const MAX_XP = RANK_AT.captain
function xpLevel(xp: number) {
  if (xp < RANK_AT.mate)  return { rank:'Deckhand',   icon: <img src={Bucket} alt="Bucket" style={{ width: '60px', height: '60px', objectFit: 'contain', verticalAlign: 'middle' }} />, next:RANK_AT.mate }
  if (xp < RANK_AT.navigator) return { rank:'First Mate', icon: <img src={Compass} alt="Compass" style={{ width: '60px', height: '60px', objectFit: 'contain', verticalAlign: 'middle' }} />, next:RANK_AT.navigator }
  if (xp < RANK_AT.captain) return { rank:'Navigator',  icon: <img src={Wheel} alt="Wheel" style={{ width: '60px', height: '60px', objectFit: 'contain', verticalAlign: 'middle' }} />,  next:RANK_AT.captain }
  return               { rank:'Captain',    icon: <img src={Hat} alt="Hat" style={{ width: '60px', height: '60px', objectFit: 'contain', verticalAlign: 'middle' }} />,  next:MAX_XP }
}
const BADGES = [
  {id:'first',xp:200,icon:<img src={Wave} alt="Wave" style={{ width: '35px', height: '20px', verticalAlign: 'middle' }} />,label:'First Wave'},{id:'steady',xp:1000,icon:<img src={Anchor} alt="Anchor" style={{ width: '35px', height: '20px', verticalAlign: 'middle' }} />,label:'Steady Sailor'},
  {id:'nav',xp:2200,icon:<img src={Compass} alt="Compass" style={{ width: '35px', height: '20px', verticalAlign: 'middle' }} />,label:'Navigator'},{id:'cap',xp:4000,icon: <img src={Hat} alt="Hat" style={{ width: '30px', height: '20px', verticalAlign: 'middle' }} />,label:'Captain'},
]

// ── Chat data ─────────────────────────────────────────────────────────────────

const SAILOR_NAMES  = ['CoralDrifter','TealHarbor','SeaSprite','SilverWave','MoonRipple','PearlTide','AquaLight','StormBreaker']
const SAILOR_COLORS = ['#7a9ab0','#6a8a9a','#8a7a9a','#6a8a78','#9a8a6a','#8a7070','#7090a8','#6a7a88']
const genSailor = () => `${SAILOR_NAMES[Math.floor(Math.random()*SAILOR_NAMES.length)]}_${Math.floor(Math.random()*90)+10}`

const SEED_MSGS = [
  {id:1,sailor:'CoralDrifter_47',color:'#7a9ab0',text:"Hey everyone 👋 Just found this place. Really needed it today.",time:'9:14 AM',isMe:false},
  {id:2,sailor:'TealHarbor_22',  color:'#6a8a9a',text:"Welcome 💙 We're all sailing together here, with no judgment.",time:'9:15 AM',isMe:false},
  {id:3,sailor:'SeaSprite_08',   color:'#8a7a9a',text:"Today was hard. I skipped breakfast again. Trying not to be too hard on myself.",time:'9:18 AM',isMe:false},
  {id:4,sailor:'MoonRipple_31',  color:'#6a8a78',text:"I ate lunch with my family for the first time in months! Small win.",time:'9:31 AM',isMe:false},
  {id:5,sailor:'TealHarbor_22',  color:'#6a8a9a',text:"THAT IS HUGE 🎉 Please be proud of yourself.",time:'9:32 AM',isMe:false},
]
const AUTO_REPLIES = [
  {sailor:'CoralDrifter_47',color:'#7a9ab0',text:"We hear you! You're not sailing this alone."},
  {sailor:'TealHarbor_22',  color:'#6a8a9a',text:"Thank you for sharing that. It matters. You matter 💙"},
  {sailor:'SeaSprite_08',   color:'#8a7a9a',text:"Sending calm waters your way 🌅"},
  {sailor:'MoonRipple_31',  color:'#6a8a78',text:"Same boat here. We've got you ⚓"},
  {sailor:'PearlTide_19',   color:'#9a8a6a',text:"This crew is with you. One wave at a time 💜"},
]

// ── Survivor letters ──────────────────────────────────────────────────────────

const LETTERS = [
  { id:1, name:'Maya, 19',  preview:'I used to measure my worth in numbers…',        glassColor:'#4e7d70', delay:'0s',
    text:`I used to measure my worth in numbers: calories, pounds, inches. At 16, those numbers were the only thing I felt I could control when everything else felt like chaos.\n\nRecovery started when someone finally said: "You are more than your body." Not a doctor, not a therapist, but my friend, sitting with me at lunch, who noticed I hadn't eaten in two days.\n\nThere were so many relapses. Recovery isn't a straight line. It's more like sailing. Some days the water is calm, and some days you're fighting a storm that feels bigger than you are. But you keep sailing.\n\nI'm 19 now. I eat breakfast every morning. Not every bite is easy, but I'm here. You can be here too.` },
  { id:2, name:'Jess, 22',  preview:'My lowest point was fainting at school…',        glassColor:'#3d6878', delay:'0.3s',
    text:`My lowest point was the day I fainted at school. I remember the fluorescent lights and feeling strangely proud, which is the most heartbreaking thing I can say.\n\nAnorexia convinced me that shrinking was an achievement. It took two hospitalizations and a therapist named Dr. Chen to help me understand what I was really starving for: safety, control, belonging.\n\nIf you're reading this: what you're feeling is real and valid, but the illness is lying to you about what you need. You deserve nourishment. You deserve to take up space.\n\nIt's been three years. I still have hard days, but I have so many more good ones.` },
  { id:3, name:'Rowan, 17', preview:'I was scared that recovery meant losing myself…', glassColor:'#4a6875', delay:'0.6s',
    text:`I was scared that if I recovered, I would lose myself. The eating disorder had become my identity: the sick one, the thin one, the one who had "control." I didn't know who I was without it.\n\nBut here's what no one tells you: recovery gives you back more of yourself than the illness ever took. I started painting again. I laughed until I cried at a movie. I ate birthday cake at my best friend's party.\n\nYou are not your eating disorder. You are the person underneath it: funny, creative, worthy of love, and waiting to come back.\n\nI'm 17 and still in recovery. It's hard. But you are never sailing alone.` },
  { id:4, name:'Sam, 21',   preview:'Food became my enemy when life felt out of control…', glassColor:'#7d6040', delay:'0.9s',
    text:`Food became my enemy when life felt out of control: a family falling apart, a school where I never fit in. Restricting felt like the one thing that was mine.\n\nWhat helped me most wasn't being told to "just eat." It was someone sitting with me, asking what was actually wrong. It was therapy that got underneath the behavior.\n\nThere's no shame in needing help. Getting help is the bravest thing you can do.\n\nTo any teen reading this: you are worth fighting for. The storm does end. There is shore.` },
  { id:5, name:'Lily, 20',  preview:'My mum noticed before I did…',                   glassColor:'#3d6880', delay:'1.2s',
    text:`My mum noticed before I did. I was so deep inside it I couldn't see what everyone else could. I was angry when she made me go to the doctor. I didn't think I was "sick enough."\n\nThat's one of the cruelest things about this illness: it tells you you're fine, that you need to lose more before you deserve help. That voice is a lie. You deserve help right now, exactly as you are.\n\nI'm 20 now and studying nutrition, the most beautiful kind of revenge on the illness that once tried to destroy me.\n\nYou are enough. You have always been enough.` },
  { id:6, name:'Alex, 23',  preview:'Nobody tells you how lonely an eating disorder is…', glassColor:'#4a5878', delay:'1.5s',
    text:`Nobody tells you how lonely an eating disorder is. How it isolates you from meals, from friends, from the simple pleasure of eating pizza with people you love.\n\nFor years I planned my entire life around avoiding food. I missed parties. I lied to my family. I built a prison and called it discipline.\n\nThe turning point was finding a community of people in recovery online. Hearing "me too" for the first time. Not being alone in it.\n\nIf you're struggling, please reach out. Breaking the silence is the first wave you have to cross. Everything after is easier than that first one.\n\nYou are not alone in this ocean.` },
]

const RESOURCES = [
  {name:'Alliance for Eating Disorders', desc:"Eating disorder helpline for support and referrals. Mon–Fri 9am–7pm ET.", contact:'1-866-662-1235',   link:'https://www.allianceforeatingdisorders.com', icon: <img src={Phone} alt="Phone" style={{ width: '50px', height: '30px', verticalAlign: 'middle' }} />},
  {name:'Crisis Text Line',      desc:"Text HOME to 741741 anytime. Free & confidential.",     contact:'Text HOME to 741741',link:'https://www.crisistextline.org', icon: <img src={ChatBubble} alt="ChatBubble" style={{ width: '50px', height: '30px', verticalAlign: 'middle' }} />,},
  {name:'Beat Eating Disorders', desc:"UK charity with helplines and youth community support.", contact:'0808 801 0677',     link:'https://www.beateatingdisorders.org.uk', icon: <img src={SeaShell} alt="Seashell" style={{ width: '50px', height: '30px', verticalAlign: 'middle' }} />,},
  {name:'Eating Disorder Hope',  desc:"Treatment finders, resources, and recovery stories.",   contact:'Online resources',  link:'https://www.eatingdisorderhope.com', icon: <img src={Star} alt="Star" style={{ width: '50px', height: '30px', verticalAlign: 'middle' }} />,},
  {name:'NAMI HelpLine',         desc:"National Alliance on Mental Illness. Free support.",    contact:'1-800-950-6264',    link:'https://www.nami.org/help', icon: <img src={Dolphin} alt="Dolphin" style={{ width: '50px', height: '30px', verticalAlign: 'middle'}} />,},
  {name:'Teen Line',             desc:"Teen-to-teen helpline staffed by trained volunteers.",   contact:'1-800-852-8336',    link:'https://teenlineonline.org', icon: <img src={CuteWave} alt="CuteWave" style={{ width: '50px', height: '30px', verticalAlign: 'middle' }} />,},
]

// ── Sailor Customization data ─────────────────────────────────────────────────

const AVATAR_OPTIONS = {
  hats: [
    { id:'sailor',  label:"Sailor Cap",      cost:0,   baseUnlocked:true  },
    { id:'beanie',  label:"Cozy Beanie",     cost:0,   baseUnlocked:true  },
    { id:'flower',  label:"Flower Crown",    cost:1200,  baseUnlocked:false },
    { id:'captain', label:"Captain's Hat",   cost:2600, baseUnlocked:false },
  ],
  jackets: [
    { id:'stripes', label:"Sailor Stripes",  cost:0,   baseUnlocked:true,  color:'#9AB3CA' },
    { id:'pink',    label:"Pink Hoodie",     cost:0,   baseUnlocked:true,  color:'#f0b4b4' },
    { id:'mint',    label:"Mint Jacket",     cost:1400,  baseUnlocked:false, color:'#a0d4b4' },
    { id:'navy',    label:"Navy Coat",       cost:2400, baseUnlocked:false, color:'#3a5a72' },
  ],
  accessories: [
    { id:'none',      label:"None",          cost:0,  baseUnlocked:true  },
    { id:'telescope', label:"Telescope",     cost:0,  baseUnlocked:true  },
    { id:'compass',   label:"Compass",       cost:1000, baseUnlocked:false },
    { id:'necklace',  label:"Anchor Pendant",cost:1500, baseUnlocked:false },
  ],
  auras: [
    { id:'none',    label:"None",            cost:0,   baseUnlocked:true,  color:'transparent' },
    { id:'sparkle', label:"Sparkle ✦",       cost:0,   baseUnlocked:true,  color:'#f0d080'     },
    { id:'ocean',   label:"Ocean Glow",      cost:1700,  baseUnlocked:false, color:'#9AB3CA'     },
    { id:'cozy',    label:"Warm Glow",       cost:2000, baseUnlocked:false, color:'#f0c080'     },
  ],
  companions: [
    { id:'none',    label:"None",            cost:0,   baseUnlocked:true,  emoji:''   },
    { id:'kitten',  label:"Sea Kitten",      cost:1200,  baseUnlocked:false, emoji: <ArtIcon src={Cat} alt="Cat" canvas={[537,293]} bbox={[195,44,371,256]} size={30} /> },
    { id:'corgi',   label:"Corgi",           cost:1600,  baseUnlocked:false, emoji: <ArtIcon src={Dog} alt="Dog" canvas={[537,293]} bbox={[169,33,367,269]} size={30} />,},
    { id:'turtle',  label:"Sea Turtle",      cost:2000, baseUnlocked:false, emoji: <ArtIcon src={Turtle} alt="Turtle" canvas={[412,225]} bbox={[69,42,344,189]} size={30} /> },
    { id:'octopus', label:"Baby Octopus",    cost:2400, baseUnlocked:false, emoji: <ArtIcon src={Octopus} alt="Octopus" canvas={[251,293]} bbox={[22,50,228,243]} size={30} />,},
  ],
}

const CABIN_DECOR = [
  { id:'couch',   label:"Comfy Couch",    emoji: <img src={Couch} alt="Couch" style={{ width: '20px', height: '20px', verticalAlign: 'middle' }} />, cost:0,   baseUnlocked:true  },
  { id:'shelf',   label:"Bookshelf",      emoji: <img src={BookStack} alt="BookStack" style={{ width: '20px', height: '20px', verticalAlign: 'middle' }} />, cost:0,   baseUnlocked:true  },
  { id:'teaset',  label:"Tea Set",        emoji: <img src={Tea} alt="Tea" style={{ width: '40px', height: '30px', verticalAlign: 'middle' }} />, cost:0,   baseUnlocked:true  },
  { id:'lights',  label:"String Lights",  emoji: <img src={Lights} alt="Lights" style={{ width: '20px', height: '20px', verticalAlign: 'middle' }} />, cost:900,  baseUnlocked:false },
  { id:'map',     label:"Map Poster",     emoji: <img src={Map} alt="Map" style={{ width: '30px', height: '15px', verticalAlign: 'middle' }} />,cost:1100,  baseUnlocked:false },
  { id:'plant',   label:"Potted Plant",   emoji: <img src={Plant} alt="Plant" style={{ width: '35px', height: '20px', verticalAlign: 'middle' }} />, cost:800,  baseUnlocked:false },
  { id:'lantern', label:"Ship Lantern",   emoji: <img src={Lantern} alt="Lantern" style={{ width: '40px', height: '20px', verticalAlign: 'middle' }} />, cost:1300,  baseUnlocked:false },
]

const NEXT_REWARDS = [
  { cost:800,  label:'Potted Plant' },
  { cost:900,  label:'String Lights' },
  { cost:1000,  label:'Compass' },
  { cost:1100,  label:'Map Poster' },
  { cost:1200,  label:'Sea Kitten Companion' },
  { cost:1300,  label:'Ship Lantern' },
  { cost:1400,  label:'Mint Jacket' },
  { cost:1500,  label:'Anchor Pendant' },
  { cost:1600,  label:'Corgi Companion' },
  { cost:1700,  label:'Ocean Aura' },
  { cost:2000, label:'Warm Glow Aura' },
  { cost:2000, label:'Sea Turtle Companion' },
  { cost:2400, label:'Baby Octopus Companion' },
  { cost:2400, label:'Navy Coat' },
  { cost:2600, label:"Captain's Hat" },
]

// ── Anorexia information (sourced from Mayo Clinic + NEDA) ────────────────────

const ANOREXIA_INFO = [
  { id:'what',       title:'What is Anorexia Nervosa?',  icon: <img src={OpenBook} alt="OpenBook" style={{ width: '40px', height: '20px', verticalAlign: 'middle' }} />, color:'#7a9ab0',
    source:'Mayo Clinic',
    body:'Anorexia nervosa is an eating disorder characterized by abnormally low body weight, intense fear of gaining weight, and a distorted perception of body image. People with anorexia place extreme value on controlling their weight and shape, using efforts that seriously interfere with daily life, health, and wellbeing.',
    points:["Affects all genders, ages, races, and backgrounds","Is a serious mental and physical health condition","Is NOT a choice, a 'phase,' or a lifestyle","Is treatable, and recovery is fully possible with the right support"] },
  { id:'restrict',   title:'Restricting Type',           icon: <img src={SeaweedImage} alt="Seaweed" style={{ width: '40px', height: '20px', verticalAlign: 'middle' }} />, color:'#6a8a9a',
    source:'Mayo Clinic / NEDA',
    body:'In the restricting subtype, people severely limit the amount and type of food they eat. This may involve fasting, skipping meals, extreme calorie counting, eliminating entire food groups, and sometimes compulsive exercise.',
    points:['Most commonly recognized subtype of anorexia','Involves strict food rules and rituals','Often accompanied by a strong fear of weight gain','May progress slowly, and early signs can be subtle'] },
  { id:'bingepurge', title:'Binge-Purge Type',           icon: <img src={Wave2} alt="Wave2" style={{ width: '35px', height: '20px', verticalAlign: 'middle' }} />, color:'#7a7a9a',
    source:'Mayo Clinic / NEDA',
    body:'Some people with anorexia also have episodes of binge eating (eating large amounts) followed by purging (through vomiting, laxatives, or over-exercise). "Atypical anorexia" occurs at any body weight and is equally serious medically.',
    points:['Combines restriction with binge-purge cycles','Atypical anorexia can occur at any body weight','Purging behaviors carry serious independent health risks','Often accompanied by shame and a feeling of loss of control'] },
  { id:'signs',      title:'Warning Signs to Know',      icon: <img src={MagnifyingGlass} alt="Magnifying Glass" style={{ width: '40px', height: '20px', verticalAlign: 'middle' }} />, color:'#8a7a60',
    source:'National Eating Disorders Association (NEDA)',
    body:'Recognizing warning signs, in yourself or someone you care about, is the first step toward getting support. No single sign is definitive, but patterns matter.',
    points:['Dramatic changes in eating habits or food rules','Preoccupation with food, calories, or weight','Withdrawing from meals or social situations involving food','Wearing baggy clothing / expressing disgust about one body','Frequent exercise despite injury, illness, or fatigue','Feeling guilty or anxious after eating'] },
  { id:'health',     title:'Health Impacts',             icon: <img src={BlueHeart} alt="Blue Heart" style={{ width: '35px', height: '20px', verticalAlign: 'middle' }} />, color:'#6a8a78',
    source:'Mayo Clinic',
    body:'Anorexia affects every system in the body. Many health effects are reversible with proper treatment and nutrition, which is why early help matters so much.',
    points:['Heart problems: the most common serious medical complication','Bone density loss (osteopenia / osteoporosis)','Hormonal disruptions affecting growth and development','Low energy, difficulty concentrating, poor sleep','Weakened immune system, hair and nail changes'] },
  { id:'recovery',   title:'Recovery is Real',           icon: <img src={Pearl} alt="Pearl" style={{ width: '35px', height: '20px', verticalAlign: 'middle' }} />, color:'#8a7a6a',
    source:'NEDA / American Journal of Psychiatry',
    body:'With appropriate treatment, the vast majority of people with anorexia nervosa recover, some fully, some over a longer journey. Recovery is not linear, but every step forward counts.',
    points:['Studies show 50–70% of people with anorexia fully recover with treatment','Recovery means living a full life: eating, connecting, thriving','Therapy, medical care, and community all play essential roles','Setbacks are not failures. They are part of the path'] },
]

// ── Self-check quiz ───────────────────────────────────────────────────────────

const QUIZ_QUESTIONS = [
  'How much have thoughts about food, eating, or your weight taken up mental space this past month?',
  'How often have you tried to eat as little as possible, even when physically hungry?',
  'How often have you felt anxious, uncomfortable, or distressed around mealtimes?',
  'How often have you felt guilty, ashamed, or upset with yourself after eating?',
  'How much has the way your body looks affected how you feel about yourself as a person?',
  'How often have you avoided social situations (like eating out) because of worries about food?',
  'How often have you felt a strong urge to exercise to make up for food you had eaten?',
  'Overall, how much is your relationship with food or your body causing you stress or difficulty?',
]
const QUIZ_LABELS = ['Not at all','A little','Sometimes','Often','Very much']

// ── SVG Helpers ───────────────────────────────────────────────────────────────

function WaveSVG({ color, opacity=1, v=0 }: { color:string; opacity?:number; v?:number }) {
  const p = [
    "M0,40 C150,80 350,0 600,40 C850,80 1050,0 1200,40 L1200,80 L0,80 Z",
    "M0,50 C200,10 400,70 600,35 C800,0 1000,60 1200,30 L1200,80 L0,80 Z",
    "M0,30 C100,60 300,20 500,50 C700,80 900,20 1200,45 L1200,80 L0,80 Z",
  ]
  return <svg viewBox="0 0 1200 80" preserveAspectRatio="none" style={{display:'block'}}><path d={p[v%3]} fill={color} opacity={opacity}/></svg>
}

function Waves({ h=100, c1='#C6DDED', c2='#9AB3CA', c3='#8aa4b4' }: { h?:number; c1?:string; c2?:string; c3?:string }) {
  return (
    <div className="wave-wrap" style={{height:h}}>
      <div className="wl wl-1" style={{height:h}}><WaveSVG color={c1} opacity={.5}/><WaveSVG color={c1} opacity={.5}/></div>
      <div className="wl wl-2" style={{height:Math.round(h*.75)}}><WaveSVG color={c2} opacity={.65} v={1}/><WaveSVG color={c2} opacity={.65} v={1}/></div>
      <div className="wl wl-3" style={{height:Math.round(h*.55)}}><WaveSVG color={c3} opacity={.9} v={2}/><WaveSVG color={c3} opacity={.9} v={2}/></div>
    </div>
  )
}

// ── Cork & Bottle SVG ─────────────────────────────────────────────────────────

function CorkSVG({ w=20, h=24 }: { w?:number; h?:number }) {
  return (
    <svg viewBox="0 0 20 24" width={w} height={h} fill="none">
      <rect x="1" y="0" width="18" height="24" rx="3" fill="#b8922e"/>
      <rect x="1" y="0" width="18" height="7" rx="3" fill="#d4aa48"/>
      <rect x="1" y="18" width="18" height="6" rx="2" fill="#8a6810"/>
      {[5,9,13,17].map(y=><line key={y} x1="2" y1={y} x2="18" y2={y} stroke="#7a5a10" strokeWidth=".6" opacity=".55"/>)}
      {[5,10,15].map(x=><line key={x} x1={x} y1="2" x2={x} y2="22" stroke="#7a5a10" strokeWidth=".4" opacity=".3"/>)}
      <rect x="1" y="0" width="18" height="4" rx="3" fill="white" opacity=".18"/>
      <rect x="15" y="0" width="4" height="24" rx="2" fill="black" opacity=".1"/>
    </svg>
  )
}

function BottleBodySVG({ color, id, open=false }: { color:string; id:number; open?:boolean }) {
  const gId = `b${id}`
  const body = `M22,22 L42,22 L41,50 C50,58 52,72 52,88 L52,158 Q52,170 32,172 Q12,170 12,158 L12,88 C12,72 14,58 23,50 Z`
  return (
    <svg viewBox="0 0 64 185" width="64" height="185" fill="none">
      <defs>
        <linearGradient id={`gd-${gId}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#000" stopOpacity=".22"/>
          <stop offset="18%" stopColor="#000" stopOpacity=".06"/>
          <stop offset="50%" stopColor="#fff" stopOpacity=".1"/>
          <stop offset="82%" stopColor="#000" stopOpacity=".04"/>
          <stop offset="100%" stopColor="#000" stopOpacity=".28"/>
        </linearGradient>
        <linearGradient id={`hl-${gId}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#fff" stopOpacity="0"/>
          <stop offset="28%" stopColor="#fff" stopOpacity=".55"/>
          <stop offset="46%" stopColor="#fff" stopOpacity=".18"/>
          <stop offset="100%" stopColor="#fff" stopOpacity="0"/>
        </linearGradient>
        <linearGradient id={`vg-${gId}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff" stopOpacity=".08"/>
          <stop offset="100%" stopColor="#000" stopOpacity=".12"/>
        </linearGradient>
        <clipPath id={`clip-${gId}`}><path d={body}/></clipPath>
      </defs>
      <path d={body} fill={color} opacity=".78"/>
      <g clipPath={`url(#clip-${gId})`} opacity=".55">
        <rect x="22" y="72" width="20" height="52" rx="3" fill="#f8f0e4"/>
        <ellipse cx="32" cy="72" rx="10" ry="4" fill="#eddec8"/>
        {[84,91,98,105,112].map(y=><line key={y} x1="25" y1={y} x2="39" y2={y} stroke="#9a8060" strokeWidth=".9" opacity=".7"/>)}
        <circle cx="32" cy="124" r="4" fill="#8B0000" opacity=".6"/>
      </g>
      <path d={body} fill={`url(#gd-${gId})`}/>
      <path d={body} fill={`url(#vg-${gId})`}/>
      <path d={body} fill={`url(#hl-${gId})`}/>
      <path d="M17,62 C15,72 14,84 14,98 L14,148" stroke="white" strokeWidth="2" fill="none" strokeLinecap="round" opacity=".38"/>
      <ellipse cx="32" cy="170" rx="17" ry="5" fill={color} opacity=".8"/>
      <ellipse cx="32" cy="170" rx="17" ry="5" fill="#000" opacity=".1"/>
      <rect x="20" y="17" width="24" height="6" rx="2.5" fill={color} opacity=".95"/>
      <rect x="20" y="17" width="24" height="6" rx="2.5" fill={`url(#gd-${gId})`}/>
      <rect x="20" y="17" width="24" height="2" rx="1" fill="white" opacity=".22"/>
      {[28,32,36].map(y=><path key={y} d={`M22,${y} Q32,${y-4} 42,${y}`} stroke="#8B6914" strokeWidth="1.3" fill="none" opacity=".6"/>)}
      <path d="M28,50 Q32,56 36,50 Q34,54 32,55 Q30,54 28,50 Z" fill="#8B0000" opacity=".75"/>
      <circle cx="32" cy="51" r="3.5" fill="#a00000" opacity=".7" className="wax-seal"/>
      <g transform="rotate(-2,32,108)">
        <rect x="17" y="92" width="30" height="36" rx="3" fill="#f8f0e4" opacity=".68"/>
        <rect x="19" y="94" width="26" height="32" rx="2" fill="none" stroke="#c8a860" strokeWidth=".5" opacity=".55"/>
        {[100,105,110,115].map(y=><line key={y} x1="22" y1={y} x2="42" y2={y} stroke="#9a8060" strokeWidth=".7" opacity=".4"/>)}
      </g>
      {open && <ellipse cx="32" cy="22" rx="10" ry="3.5" fill={color} opacity=".7"><animate attributeName="opacity" values=".7;1;.7" dur="1.5s" repeatCount="indefinite"/></ellipse>}
    </svg>
  )
}

type BottlePhase = 'idle'|'popping'|'open'

function BottleCard({ letter, onClick }: { letter:typeof LETTERS[0] & { translations?:Record<string,string>|null; previewTr?:Record<string,string> }; onClick:()=>void }) {
  const { t, lang } = useI18n()
  const [phase, setPhase] = useState<BottlePhase>('idle')
  const [corkGone, setCorkGone] = useState(false)
  function handleClick() {
    if (phase !== 'idle') return
    setPhase('popping')
    setTimeout(() => setCorkGone(true), 420)
    setTimeout(() => { setPhase('open'); onClick() }, 700)
    setTimeout(() => { setPhase('idle'); setCorkGone(false) }, 4000)
  }
  return (
    <div className={`bottle-card ${phase==='idle'?'idle':phase==='popping'?'shaking':''}`} style={{animationDelay:letter.delay,textAlign:'center',cursor:'pointer'}} onClick={handleClick} role="button" tabIndex={0} onKeyDown={e=>{if(e.key==='Enter')handleClick()}} aria-label={`Read letter from ${letter.name}`}>
      <div style={{position:'relative',width:64,height:209,margin:'0 auto'}}>
        {!corkGone && (
          <div className={phase==='popping'?'cork-popping':'cork-idle'} style={{position:'absolute',top:-2,left:'50%',transform:'translateX(-50%)',zIndex:10,transformOrigin:'center bottom'}}>
            <CorkSVG w={20} h={24}/>
          </div>
        )}
        <div style={{position:'absolute',top:24,left:0}}><BottleBodySVG color={letter.glassColor} id={letter.id} open={corkGone}/></div>
      </div>
      <div style={{marginTop:10,fontSize:13,color:'#2c4a5c',fontWeight:700}}>{letter.name}</div>
      <div style={{fontSize:11,color:'#6a8a98',marginTop:4,maxWidth:130,lineHeight:1.4}}>{letter.previewTr?.[lang] || t(letter.preview)}</div>
    </div>
  )
}

function ScrollModal({ letter, onClose, hearts }: { letter:typeof LETTERS[0] & { translations?:Record<string,string>|null }; onClose:()=>void; hearts?:Hearts }) {
  const { t, lang } = useI18n()
  const [phase, setPhase] = useState<'appearing'|'unfurling'|'open'>('appearing')
  useEffect(() => {
    const t1 = setTimeout(() => setPhase('unfurling'), 40)
    const t2 = setTimeout(() => setPhase('open'), 980)
    return () => { clearTimeout(t1); clearTimeout(t2) }
  }, [])
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key==='Escape') onClose() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])
  return (
    <div className="scroll-modal-wrap" onClick={onClose}>
      <div className={`scroll-modal ${phase==='unfurling'?'unfurling':phase==='open'?'open':''}`} style={{opacity:phase==='appearing'?0:1,transform:phase==='appearing'?'perspective(700px) rotateX(84deg) scaleY(.04)':undefined}} onClick={e=>e.stopPropagation()}>
        <div className="scroll-rod" style={{margin:'0 -2px'}}/>
        <div className="scroll-body">
          <button onClick={onClose} style={{position:'absolute',top:22,right:20,background:'rgba(58,42,26,.08)',border:'none',color:'#6a5030',width:30,height:30,borderRadius:'50%',cursor:'pointer',fontSize:17,display:'flex',alignItems:'center',justifyContent:'center'}}>×</button>
          <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:20}}>
            <div style={{width:36,height:36,borderRadius:'50%',background:'radial-gradient(circle at 40% 35%,#c00,#600)',boxShadow:'0 2px 8px rgba(0,0,0,.25)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:16,flexShrink:0}}><Icon name="heartLetter" size={20}/></div>
            <div>
              <div className="font-display" style={{color:'#3a2a1a',fontWeight:600,fontSize:18}}>{t("A letter from {name}",{name:letter.name})}</div>
              <div style={{fontSize:11,color:'#9a8060',letterSpacing:'.08em',textTransform:'uppercase',marginTop:2}}>{t("Found washed ashore")}</div>
            </div>
          </div>
          <svg viewBox="0 0 480 12" style={{width:'100%',marginBottom:18,opacity:.4}}><path d="M0,6 C60,0 120,12 180,6 C240,0 300,12 360,6 C420,0 480,12 480,6" stroke="#9a8060" strokeWidth="1.5" fill="none"/></svg>
          {phase==='open' && <div className="scroll-text-reveal" style={{color:'#3a2a1a',lineHeight:1.95,fontSize:14.5,whiteSpace:'pre-line',maxHeight:'52vh',overflowY:'auto',fontFamily:"'Playfair Display',Georgia,serif"}}>{(letter.translations?.[lang] || t(letter.text))}</div>}
          {phase!=='open' && <div style={{height:200}}/>}
          {phase==='open' && hearts && <div style={{marginTop:16,textAlign:'center'}} onClick={e=>e.stopPropagation()}><HeartButton id={letter.id} hearts={hearts}/></div>}
          {phase==='open' && <div style={{marginTop:22,paddingTop:16,borderTop:'1px dashed rgba(154,128,80,.3)',fontSize:13,color:'#9a8060',fontStyle:'italic',textAlign:'center'}}>{t("You are never sailing alone.")} <img src={AnchorImage} alt="Anchor Icon" style={{ width: '16px', height: '16px', verticalAlign: 'middle' }} /></div>}
        </div>
        <div className="scroll-rod" style={{margin:'0 -2px'}}/>
      </div>
    </div>
  )
}

// ── Ocean life ────────────────────────────────────────────────────────────────

function FishSVG({ color, size=34, flip=false }: { color:string; size?:number; flip?:boolean }) {
  return (
    <svg width={size} height={size*.6} viewBox="0 0 60 36" fill="none" style={{transform:flip?'scaleX(-1)':'none'}}>
      <path d="M42 18 C42 18 56 10 58 18 C56 26 42 18 42 18Z" fill={color} opacity=".85"/>
      <ellipse cx="24" cy="18" rx="22" ry="12" fill={color} opacity=".85"/>
      <circle cx="10" cy="14" r="3.5" fill="white" opacity=".9"/>
      <circle cx="9" cy="13" r="1.8" fill="#2c4a5c"/>
    </svg>
  )
}

function JellySVG({ color, size=48 }: { color:string; size?:number }) {
  return (
    <div className="animate-jellyfish" style={{width:size}}>
      <svg viewBox="0 0 50 70" fill="none" width={size}>
        <ellipse cx="25" cy="20" rx="20" ry="18" fill={color} opacity=".55"/>
        <ellipse cx="25" cy="20" rx="20" ry="18" fill="white" opacity=".1"/>
        {[10,17,25,33,40].map((x,i)=>(
          <path key={i} d={`M${x} 36 Q${x+(i%2?2:-2)} ${50+i*3} ${x+(i%2?-1:1)} ${60+i*2}`} stroke={color} strokeWidth="1.5" opacity=".45" fill="none" strokeLinecap="round"/>
        ))}
      </svg>
    </div>
  )
}

function Seaweed({ color, h=80 }: { color:string; h?:number }) {
  return (
    <div className="animate-seaweed" style={{display:'inline-block',height:h}}>
      <svg viewBox="0 0 20 80" width="16" height={h} fill="none">
        <path d="M10 80 C10 80 4 65 8 55 C12 45 16 40 10 28 C4 16 8 5 10 0" stroke={color} strokeWidth="3" strokeLinecap="round" fill="none" opacity=".65"/>
        <path d="M10 60 C10 60 2 55 4 48" stroke={color} strokeWidth="2" strokeLinecap="round" fill="none" opacity=".45"/>
        <path d="M10 40 C10 40 18 35 16 28" stroke={color} strokeWidth="2" strokeLinecap="round" fill="none" opacity=".45"/>
      </svg>
    </div>
  )
}

function OceanLife() {
  const fish = [
    {color:'#7a9ab0',size:30,top:'22%',dur:28,delay:0},{color:'#8a9a80',size:22,top:'55%',dur:22,delay:6,flip:true},
    {color:'#9a8070',size:26,top:'38%',dur:35,delay:12},{color:'#8a7a9a',size:20,top:'72%',dur:19,delay:3,flip:true},
    {color:'#6a8a9a',size:32,top:'16%',dur:40,delay:18,flip:true},{color:'#9a9070',size:20,top:'80%',dur:26,delay:9},
  ]
  const bubbles = Array.from({length:10},(_,i)=>({id:i,left:4+i*9,size:5+Math.random()*9,delay:i*.75,dur:4+Math.random()*4}))
  return (
    <div style={{position:'absolute',inset:0,overflow:'hidden',pointerEvents:'none'}}>
      {fish.map((f,i)=>(
        <div key={i} className={f.flip?'fish-l':'fish-r'} style={{top:f.top,animationDuration:`${f.dur}s`,animationDelay:`${f.delay}s`}}>
          <FishSVG color={f.color} size={f.size} flip={f.flip}/>
        </div>
      ))}
      {bubbles.map(b=><div key={b.id} className="bubble" style={{left:`${b.left}%`,bottom:16,width:b.size,height:b.size,animationDuration:`${b.dur}s`,animationDelay:`${b.delay}s`}}/>)}
    </div>
  )
}

function SeabedDecor() {
  const items = [
    {t:'weed',c:'#5a7a6a',h:70},{t:'weed',c:'#4a6878',h:50},{t:'coral',c:'#9a7060',sz:30},
    {t:'weed',c:'#6a8a78',h:60},{t:'weed',c:'#4a6870',h:80},{t:'weed',c:'#5a7888',h:45},
    {t:'coral',c:'#8a7050',sz:26},{t:'weed',c:'#4a6878',h:65},{t:'weed',c:'#5a7a6a',h:55},
  ]
  return (
    <div style={{position:'absolute',bottom:0,left:0,right:0,display:'flex',alignItems:'flex-end',gap:10,padding:'0 32px',pointerEvents:'none',overflow:'hidden',height:90}}>
      {items.map((it,i)=>{
        if(it.t==='weed') return <Seaweed key={i} color={it.c} h={it.h as number}/>
        return <div key={i} style={{width:it.sz,height:Math.round((it.sz as number)*.72),borderRadius:'50% 50% 50% 50%/60% 60% 40% 40%',background:`linear-gradient(135deg,${it.c},#c8a860)`,marginBottom:3,animation:'coral-sway 3s ease-in-out infinite',transformOrigin:'bottom center',animationDelay:`${i*.3}s`}}/>
      })}
    </div>
  )
}

function RainDrops({ n=20 }:{n?:number}) {
  const drops = Array.from({length:n},(_,i)=>({id:i,left:Math.random()*100,dur:.65+Math.random()*.8,delay:Math.random()*2,h:12+Math.random()*14}))
  return (
    <div style={{position:'absolute',inset:0,pointerEvents:'none',overflow:'hidden'}}>
      {drops.map(d=><div key={d.id} className="rain-drop" style={{left:`${d.left}%`,height:d.h,animationDuration:`${d.dur}s`,animationDelay:`${d.delay}s`}}/>)}
    </div>
  )
}

function Stars() {
  const stars = Array.from({length:36},(_,i)=>({id:i,x:Math.random()*100,y:Math.random()*55,s:Math.random()*2+.5,del:Math.random()*4,dur:2+Math.random()*3}))
  return (
    <div style={{position:'absolute',inset:0,pointerEvents:'none',overflow:'hidden'}}>
      {stars.map(s=><div key={s.id} className="animate-twinkle" style={{position:'absolute',borderRadius:'50%',background:'white',left:`${s.x}%`,top:`${s.y}%`,width:s.s,height:s.s,animationDelay:`${s.del}s`,animationDuration:`${s.dur}s`}}/>)}
    </div>
  )
}

function ShipSVG({ stormy=false, size=120 }:{stormy?:boolean;size?:number}) {
  return (
    <div className={stormy?'animate-storm':'animate-bob'} style={{width:size,filter:'drop-shadow(0 6px 14px rgba(44,74,92,.28))'}}>
      <svg viewBox="0 0 120 100" fill="none">
        <line x1="60" y1="15" x2="60" y2="58" stroke="#c8a97a" strokeWidth="2.5" strokeLinecap="round"/>
        <path d="M61 18 L85 50 L61 55 Z" fill="#f8f3ee" opacity=".95"/>
        <path d="M59 22 L38 48 L59 52 Z" fill="#E0D8D0" opacity=".9"/>
        <path d="M20 62 L100 62 L90 78 L30 78 Z" fill="#3a5a72" stroke="#4a6a82" strokeWidth="1.5"/>
        <path d="M30 64 L90 64 L85 70 L35 70 Z" fill="#4a6a82" opacity=".4"/>
        <path d="M60 15 L60 8 L73 11 L60 14 Z" fill="#9AB3CA"/>
      </svg>
    </div>
  )
}

function LighthouseSVG() {
  return (
    <svg viewBox="0 0 80 160" fill="none" width="80">
      <rect x="25" y="130" width="30" height="30" rx="3" fill="#C6DDED"/>
      <path d="M28 40 L52 40 L50 130 L30 130 Z" fill="#f8f3ee" stroke="#C6DDED" strokeWidth="1"/>
      <path d="M28 60 L52 60 L51 75 L29 75 Z" fill="#9a7060" opacity=".65"/>
      <path d="M29 95 L51 95 L50.5 110 L29.5 110 Z" fill="#9a7060" opacity=".65"/>
      <rect x="24" y="25" width="32" height="16" rx="3" fill="#2c4a5c"/>
      <circle cx="40" cy="33" r="8" fill="#c49a42" className="animate-lh-glow"/>
      <circle cx="40" cy="33" r="5" fill="#fff" opacity=".95"/>
      <path d="M22 25 L58 25 L50 18 L30 18 Z" fill="#2c4a5c"/>
      <path d="M30 18 L50 18 L44 12 L36 12 Z" fill="#2c4a5c"/>
      <rect x="35" y="55" width="10" height="12" rx="5" fill="#C6DDED" opacity=".7"/>
      <rect x="35" y="90" width="10" height="12" rx="5" fill="#C6DDED" opacity=".7"/>
    </svg>
  )
}

// ── Confetti ──────────────────────────────────────────────────────────────────

function Confetti() {
  const pieces = Array.from({length:28},(_,i)=>({id:i,left:Math.random()*100,size:6+Math.random()*8,color:['#9AB3CA','#8a9a80','#c49a42','#9a8a9a','#8a7060','#6a8a9a'][i%6],delay:Math.random()*.8,dur:1.2+Math.random()*.8,rot:Math.random()*360}))
  return (
    <div style={{position:'absolute',top:0,left:0,right:0,height:120,overflow:'hidden',pointerEvents:'none'}}>
      {pieces.map(p=><div key={p.id} className="confetti-piece" style={{left:`${p.left}%`,top:0,width:p.size,height:p.size*.6,background:p.color,animationDuration:`${p.dur}s`,animationDelay:`${p.delay}s`,transform:`rotate(${p.rot}deg)`}}/>)}
    </div>
  )
}

// ── Avatar SVG ────────────────────────────────────────────────────────────────

function AvatarSVG({ hat='sailor', jacket='stripes', accessory='none', aura='none', companion='none' }: { hat?:string; jacket?:string; accessory?:string; aura?:string; companion?:string }) {
  const jc: Record<string,string> = { stripes:'#9AB3CA', pink:'#f0b4b4', mint:'#a0d4b4', navy:'#3a5a72' }
  const ac: Record<string,string> = { none:'transparent', sparkle:'#f0d080', ocean:'#9AB3CA', cozy:'#f0c080' }
  const jColor = jc[jacket] || '#9AB3CA'
  const aColor = ac[aura] || 'transparent'

  return (
    <svg viewBox="0 0 160 195" width="100%" style={{maxWidth:160,display:'block',margin:'0 auto'}}>
      {/* aura */}
      {aura!=='none'&&<><ellipse cx="80" cy="160" rx="58" ry="26" fill={aColor} opacity=".25"/><ellipse cx="80" cy="95" rx="65" ry="82" fill={aColor} opacity=".08"/></>}
      {aura==='sparkle'&&['34,46','122,40','138,95','30,108'].map((pos,i)=><text key={i} x={pos.split(',')[0]} y={pos.split(',')[1]} fontSize="11" fill="#f0d080" opacity=".8">✦</text>)}
      {/* shadow */}
      <ellipse cx="80" cy="184" rx="40" ry="9" fill="rgba(0,0,0,.09)"/>
      {/* legs */}
      <rect x="57" y="152" width="18" height="28" rx="8" fill={jColor}/>
      <rect x="83" y="152" width="18" height="28" rx="8" fill={jColor}/>
      <ellipse cx="66" cy="180" rx="13" ry="6" fill="#2c3a4a"/>
      <ellipse cx="92" cy="180" rx="13" ry="6" fill="#2c3a4a"/>
      {/* body */}
      <rect x="40" y="98" width="78" height="60" rx="16" fill={jColor}/>
      {jacket==='stripes'&&<>
        <rect x="40" y="105" width="78" height="9" fill="white" opacity=".3"/>
        <rect x="40" y="122" width="78" height="9" fill="white" opacity=".3"/>
        <rect x="40" y="139" width="78" height="9" fill="white" opacity=".3"/>
        <path d="M56 98 L80 120 L104 98 L92 98 L80 114 L68 98 Z" fill="white" opacity=".75"/>
        <path d="M73 114 L80 122 L87 114 L80 110 Z" fill="#c87070"/>
      </>}
      {jacket==='pink'&&<>
        <path d="M53 98 Q80 86 107 98 Q101 90 80 88 Q59 90 53 98 Z" fill={jColor} opacity=".55"/>
        <rect x="62" y="132" width="34" height="17" rx="7" fill="rgba(0,0,0,.06)"/>
      </>}
      {jacket==='mint'&&<>
        {[107,120,133,146].map(y=><circle key={y} cx="80" cy={y} r="2.2" fill="white" opacity=".55"/>)}
        <path d="M58 98 L80 112 L102 98" fill="none" stroke="rgba(255,255,255,.5)" strokeWidth="2"/>
      </>}
      {jacket==='navy'&&<>
        {[110,124,138].map(y=><><circle key={`l${y}`} cx="70" cy={y} r="3.2" fill="#c49a42"/><circle key={`r${y}`} cx="90" cy={y} r="3.2" fill="#c49a42"/></>)}
        <rect x="38" y="98" width="16" height="6" rx="3" fill="#c49a42"/>
        <rect x="104" y="98" width="16" height="6" rx="3" fill="#c49a42"/>
      </>}
      {/* arms */}
      <ellipse cx="32" cy="118" rx="14" ry="9" fill={jColor} transform="rotate(-15 32 118)"/>
      <ellipse cx="128" cy="118" rx="14" ry="9" fill={jColor} transform="rotate(15 128 118)"/>
      <circle cx="25" cy="128" r="9" fill="#f5d5b0"/>
      <circle cx="135" cy="128" r="9" fill="#f5d5b0"/>
      {/* neck */}
      <rect x="70" y="86" width="20" height="14" rx="6" fill="#f5d5b0"/>
      {/* head */}
      <circle cx="80" cy="66" r="34" fill="#f5d5b0"/>
      {/* hair */}
      <path d="M47 62 Q50 30 80 26 Q110 30 113 62 L113 52 Q108 22 80 18 Q52 22 47 52 Z" fill="#4a3020"/>
      <ellipse cx="48" cy="66" rx="8" ry="13" fill="#4a3020"/>
      <ellipse cx="112" cy="66" rx="8" ry="13" fill="#4a3020"/>
      {/* eyes */}
      <ellipse cx="68" cy="63" rx="6" ry="7" fill="#3a2a1a"/>
      <ellipse cx="92" cy="63" rx="6" ry="7" fill="#3a2a1a"/>
      <ellipse cx="66" cy="60" rx="2.5" ry="3" fill="white"/>
      <ellipse cx="90" cy="60" rx="2.5" ry="3" fill="white"/>
      <path d="M62 56 L60 51" stroke="#3a2a1a" strokeWidth="1.3" strokeLinecap="round"/>
      <path d="M67 55 L66 50" stroke="#3a2a1a" strokeWidth="1.3" strokeLinecap="round"/>
      <path d="M74 56 L75 51" stroke="#3a2a1a" strokeWidth="1.3" strokeLinecap="round"/>
      <path d="M86 56 L84 51" stroke="#3a2a1a" strokeWidth="1.3" strokeLinecap="round"/>
      <path d="M93 55 L94 50" stroke="#3a2a1a" strokeWidth="1.3" strokeLinecap="round"/>
      {/* nose + smile */}
      <circle cx="80" cy="71" r="2" fill="#d09080" opacity=".6"/>
      <path d="M72 79 Q80 86 88 79" stroke="#c07060" strokeWidth="2" fill="none" strokeLinecap="round"/>
      {/* blush */}
      <ellipse cx="57" cy="73" rx="9" ry="5" fill="#f0a090" opacity=".28"/>
      <ellipse cx="103" cy="73" rx="9" ry="5" fill="#f0a090" opacity=".28"/>
      {/* HAT */}
      {hat==='sailor'&&<>
        <ellipse cx="80" cy="34" rx="38" ry="9" fill="white" opacity=".95"/>
        <rect x="54" y="14" width="52" height="23" rx="4" fill="white" opacity=".95"/>
        <rect x="54" y="30" width="52" height="6" fill="#9AB3CA"/>
        <text x="80" y="26" textAnchor="middle" fontSize="10" fill="#2c4a5c"><image href={AnchorImage} x="75" y="18" width="10" height="10" /></text>
      </>}
      {hat==='beanie'&&<>
        <path d="M46 60 Q48 22 80 18 Q112 22 114 60 Z" fill="#9a8090"/>
        <path d="M46 56 Q80 50 114 56 L114 60 L46 60 Z" fill="#8a7080"/>
        <circle cx="80" cy="18" r="9" fill="#c0a0b0"/>
      </>}
      {hat==='flower'&&<g>
        {[0,60,120,180,240,300].map((angle,i)=>{
          const rad=angle*Math.PI/180; const cx=80+22*Math.cos(rad), cy=36+22*Math.sin(rad)
          return <ellipse key={i} cx={cx} cy={cy} rx="9" ry="6" fill={['#f0c0c0','#f0d080','#c0d0f0','#d0c0f0','#c0f0d0','#f0d0a0'][i]} transform={`rotate(${angle} ${cx} ${cy})`}/>
        })}
        <circle cx="80" cy="36" r="10" fill="#f0e080"/>
        <circle cx="80" cy="36" r="4" fill="#c49a42"/>
        <path d="M48 60 Q80 54 112 60" stroke="#5a8050" strokeWidth="3" fill="none" strokeLinecap="round"/>
      </g>}
      {hat==='captain'&&<>
        <ellipse cx="80" cy="40" rx="44" ry="9" fill="#2c4a5c"/>
        <rect x="50" y="10" width="60" height="32" rx="4" fill="#2c4a5c"/>
        <rect x="50" y="36" width="60" height="6" fill="#c49a42"/>
        <circle cx="80" cy="25" r="11" fill="#c49a42" opacity=".9"/>
        <text x="80" y="29" textAnchor="middle" fontSize="11" fill="#2c4a5c"><image href={AnchorImage} x="75" y="22" width="10" height="10" /></text>
      </>}
      {/* ACCESSORY */}
      {accessory==='telescope'&&<g transform="translate(130,110) rotate(-20)">
        <rect x="0" y="0" width="32" height="10" rx="5" fill="#a08040"/>
        <rect x="0" y="0" width="16" height="10" rx="5" fill="#c09850"/>
        <circle cx="31" cy="5" r="6" fill="#4a7a9a" stroke="#2a5a7a" strokeWidth="1.5"/>
        <circle cx="29" cy="3" r="2" fill="white" opacity=".4"/>
      </g>}
      {accessory==='compass'&&<g transform="translate(132,118)">
        <circle cx="10" cy="10" r="13" fill="#c49a42" stroke="#8a6020" strokeWidth="2"/>
        <circle cx="10" cy="10" r="9" fill="#f8f3ee"/>
        <path d="M10 3 L12 17 L10 14 L8 17 Z" fill="#c84040"/>
        <path d="M10 17 L8 3 L10 6 L12 3 Z" fill="#3a5a72"/>
        <circle cx="10" cy="10" r="2" fill="#3a3030"/>
      </g>}
      {accessory==='necklace'&&<>
        <path d="M64 98 Q80 108 96 98" stroke="#c49a42" strokeWidth="2" fill="none"/>
        <text x="80" y="116" textAnchor="middle" fontSize="12" fill="#c49a42"><image href={AnchorImage} x="75" y="110" width="10" height="10" /></text>
      </>}
      {/* COMPANION */}
      {companion==='kitten'&&<g transform="translate(116 132)">
        <circle cx="20" cy="26" r="18" fill="#d4b8a0"/>
        <path d="M8 14 L4 2 L14 10 Z" fill="#d4b8a0"/>
        <path d="M32 14 L36 2 L26 10 Z" fill="#d4b8a0"/>
        <path d="M9 13 L7 5 L13 11 Z" fill="#e0a090" opacity=".6"/>
        <path d="M31 13 L33 5 L27 11 Z" fill="#e0a090" opacity=".6"/>
        <circle cx="14" cy="23" r="3.5" fill="#3a2a1a"/>
        <circle cx="26" cy="23" r="3.5" fill="#3a2a1a"/>
        <circle cx="13" cy="21" r="1.5" fill="white"/>
        <circle cx="25" cy="21" r="1.5" fill="white"/>
        <circle cx="20" cy="28" r="3" fill="#e0a090"/>
        <path d="M17 30 Q20 33 23 30" stroke="#a07060" strokeWidth="1.2" fill="none"/>
        <line x1="2" y1="27" x2="16" y2="28" stroke="rgba(80,60,40,.3)" strokeWidth="1"/>
        <line x1="24" y1="28" x2="38" y2="27" stroke="rgba(80,60,40,.3)" strokeWidth="1"/>
      </g>}
      {companion==='corgi'&&<g transform="translate(114 126)">
        <ellipse cx="22" cy="36" rx="18" ry="12" fill="#d4a060"/>
        <circle cx="22" cy="20" r="16" fill="#d4a060"/>
        <ellipse cx="10" cy="8" rx="8" ry="12" fill="#d4a060" transform="rotate(-10 10 8)"/>
        <ellipse cx="34" cy="8" rx="8" ry="12" fill="#d4a060" transform="rotate(10 34 8)"/>
        <ellipse cx="10" cy="8" rx="5" ry="9" fill="#f0d0a0" transform="rotate(-10 10 8)"/>
        <ellipse cx="34" cy="8" rx="5" ry="9" fill="#f0d0a0" transform="rotate(10 34 8)"/>
        <circle cx="16" cy="19" r="3" fill="#3a2a1a"/>
        <circle cx="28" cy="19" r="3" fill="#3a2a1a"/>
        <ellipse cx="22" cy="25" rx="5" ry="3.5" fill="#c08050"/>
        <path d="M18 27 Q22 30 26 27" stroke="#8a5040" strokeWidth="1.2" fill="none"/>
        <ellipse cx="11" cy="23" rx="5" ry="3" fill="#f0a090" opacity=".28"/>
        <ellipse cx="33" cy="23" rx="5" ry="3" fill="#f0a090" opacity=".28"/>
      </g>}
      {companion==='turtle'&&<g transform="translate(118 134)">
        <ellipse cx="20" cy="28" rx="20" ry="14" fill="#5a8a60"/>
        <circle cx="20" cy="26" r="15" fill="#7aaa78"/>
        <circle cx="20" cy="22" r="6" fill="#4a7a50" opacity=".5"/>
        {[[-7,3],[7,3],[0,10]].map(([dx,dy],i)=><ellipse key={i} cx={20+dx} cy={22+dy} rx="5" ry="4" fill="#4a7a50" opacity=".38"/>)}
        <circle cx="34" cy="16" r="8" fill="#5a8060"/>
        <circle cx="37" cy="13" r="2.5" fill="#3a2a1a"/>
        <ellipse cx="3" cy="26" rx="5" ry="9" fill="#5a8060" transform="rotate(20 3 26)"/>
        <ellipse cx="37" cy="26" rx="5" ry="9" fill="#5a8060" transform="rotate(-20 37 26)"/>
      </g>}
      {companion==='octopus'&&<g transform="translate(115 122)">
        <circle cx="20" cy="22" r="18" fill="#9a7ab0"/>
        <circle cx="14" cy="17" r="4" fill="white"/>
        <circle cx="26" cy="17" r="4" fill="white"/>
        <circle cx="14" cy="17" r="2" fill="#3a2a1a"/>
        <circle cx="26" cy="17" r="2" fill="#3a2a1a"/>
        <path d="M18 24 Q20 27 22 24" stroke="#7a5a90" strokeWidth="1.5" fill="none"/>
        {[[5,36,2,50],[10,38,6,54],[15,39,14,56],[20,40,20,57],[25,39,26,56],[30,38,34,54],[35,36,38,50]].map(([x1,y1,x2,y2],i)=>(
          <path key={i} d={`M${x1} ${y1} Q${(x1+x2)/2+(i%2?3:-3)} ${(y1+y2)/2} ${x2} ${y2}`} stroke="#9a7ab0" strokeWidth="3" fill="none" strokeLinecap="round"/>
        ))}
        {[[12,29],[20,31],[28,29]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="2.5" fill="#c0a0d0" opacity=".45"/>)}
      </g>}
    </svg>
  )
}

// ── Cabin Interior SVG ────────────────────────────────────────────────────────

function CabinInteriorSVG({ placed }: { placed:string[] }) {
  return (
    <svg viewBox="0 0 460 200" width="100%" style={{borderRadius:12,display:'block'}}>
      {/* wooden walls */}
      <rect width="460" height="200" fill="#c8a060"/>
      {[0,22,44,66,88,110,132,154,176].map(y=><rect key={y} x="0" y={y} width="460" height="20" fill="none" stroke="rgba(0,0,0,.07)" strokeWidth="1"/>)}
      {/* floor */}
      <rect x="0" y="158" width="460" height="42" fill="#9a6830"/>
      {[168,183,198].map(y=><rect key={y} x="0" y={y} width="460" height="13" fill="none" stroke="rgba(0,0,0,.1)" strokeWidth="1"/>)}
      {/* porthole */}
      <circle cx="386" cy="70" r="46" fill="#2c4a5c" stroke="#7a5020" strokeWidth="6"/>
      <circle cx="386" cy="70" r="40" fill="#C6DDED"/>
      <path d="M346 80 C366 70 386 76 406 70 L412 110 L348 110 Z" fill="#9AB3CA" opacity=".7"/>
      <circle cx="374" cy="53" r="11" fill="#f0e0a0"/>
      <circle cx="400" cy="48" r="2" fill="white" opacity=".8"/>
      <circle cx="393" cy="44" r="1.2" fill="white" opacity=".6"/>
      <line x1="344" y1="70" x2="428" y2="70" stroke="#7a5020" strokeWidth="3"/>
      <line x1="386" y1="28" x2="386" y2="112" stroke="#7a5020" strokeWidth="3"/>
      <circle cx="386" cy="70" r="40" fill="none" stroke="#7a5020" strokeWidth="4"/>
      {/* string lights */}
      <path d="M0 14 Q60 7 120 14 Q180 21 240 14 Q300 7 360 14 Q420 7 460 14" stroke={placed.includes('lights')?"#f0d080":"rgba(200,160,50,.2)"} strokeWidth="1.5" fill="none"/>
      {placed.includes('lights')&&[28,88,148,208,268,328,388].map(x=><circle key={x} cx={x} cy={13} r="5" fill="#f0d080" opacity=".85"/>)}
      {/* map poster */}
      {placed.includes('map')&&<g transform="translate(14 28)">
        <rect width="78" height="56" rx="4" fill="#f8f0e4" stroke="#c8a060" strokeWidth="1.5"/>
        <rect x="4" y="4" width="70" height="48" rx="3" fill="#ede0c0"/>
        <path d="M10 24 Q26 18 40 28 Q54 36 68 26" stroke="#8a7050" strokeWidth="1.2" fill="none"/>
        <path d="M12 36 Q28 30 44 38 Q58 46 66 38" stroke="#8a7050" strokeWidth="1" fill="none" opacity=".55"/>
        <circle cx="38" cy="26" r="4.5" fill="#c84040" opacity=".7"/>
        <circle cx="38" cy="26" r="1.8" fill="white"/>
      </g>}
      {/* bookshelf */}
      {placed.includes('shelf')&&<g transform="translate(106 30)">
        <rect x="0" y="0" width="104" height="8" rx="3" fill="#8a5a20"/>
        <rect x="0" y="34" width="104" height="8" rx="3" fill="#8a5a20"/>
        <rect x="0" y="0" width="6" height="82" rx="3" fill="#8a5a20"/>
        <rect x="98" y="0" width="6" height="82" rx="3" fill="#8a5a20"/>
        {[{x:9,c:'#c49a42',w:12,h:28},{x:23,c:'#9AB3CA',w:10,h:26},{x:35,c:'#e09080',w:9,h:24},{x:46,c:'#a0c0a0',w:11,h:27},{x:59,c:'#c0a0c0',w:9,h:25},{x:70,c:'#9a8060',w:12,h:28},{x:84,c:'#8aA0B0',w:8,h:24}].map((b,i)=>(
          <rect key={i} x={b.x} y={8} width={b.w} height={b.h} rx="2" fill={b.c}/>
        ))}
        <ellipse cx="32" cy="54" r="12" fill="#b0c890" opacity=".8"/>
        <rect x="24" y="62" width="16" height="8" rx="2" fill="#8a5a20"/>
      </g>}
      {/* couch */}
      {placed.includes('couch')&&<g transform="translate(16 110)">
        <rect x="0" y="0" width="112" height="36" rx="10" fill="#9a8070"/>
        <rect x="4" y="22" width="104" height="28" rx="8" fill="#b09880"/>
        <rect x="0" y="8" width="16" height="42" rx="8" fill="#9a8070"/>
        <rect x="96" y="8" width="16" height="42" rx="8" fill="#9a8070"/>
        <rect x="8" y="25" width="96" height="10" rx="5" fill="rgba(255,255,255,.12)"/>
        <rect x="36" y="3" width="36" height="20" rx="8" fill="#C6DDED" opacity=".75"/>
      </g>}
      {/* tea set */}
      {placed.includes('teaset')&&<g transform="translate(264 112)">
        <rect x="0" y="24" width="68" height="26" rx="5" fill="#8a5a20"/>
        <rect x="3" y="46" width="8" height="14" rx="3" fill="#7a4a10"/>
        <rect x="57" y="46" width="8" height="14" rx="3" fill="#7a4a10"/>
        <rect x="0" y="19" width="68" height="8" rx="3" fill="#dfeaeb"/>
        <ellipse cx="25" cy="15" rx="15" ry="12" fill="#9AB3CA" stroke="#6a8aa0" strokeWidth="1.2"/>
        <path d="M37 13 Q44 9 43 17" fill="none" stroke="#6a8aa0" strokeWidth="2" strokeLinecap="round"/>
        <ellipse cx="25" cy="5" rx="8" ry="3.5" fill="#7a9ab0"/>
        <rect x="46" y="19" width="13" height="9" rx="3" fill="#f8f3ee"/>
        <path d="M57 23 Q60 21 61 25" fill="none" stroke="#c8a870" strokeWidth="1.2"/>
      </g>}
      {/* plant */}
      {placed.includes('plant')&&<g transform="translate(202 92)">
        <ellipse cx="20" cy="58" rx="17" ry="9" fill="#7a4a18"/>
        <rect x="7" y="44" width="26" height="18" rx="3" fill="#9a6030"/>
        <ellipse cx="20" cy="42" rx="20" ry="17" fill="#4a8040" opacity=".9"/>
        <path d="M20 42 Q9 28 13 18" stroke="#3a6030" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
        <path d="M20 42 Q31 28 27 18" stroke="#3a6030" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
        <path d="M20 40 Q15 24 17 12" stroke="#3a6030" strokeWidth="2" fill="none" strokeLinecap="round"/>
      </g>}
      {/* lantern */}
      {placed.includes('lantern')&&<g transform="translate(68 16)">
        <line x1="14" y1="0" x2="14" y2="12" stroke="#8a6030" strokeWidth="1.5"/>
        <rect x="5" y="12" width="18" height="34" rx="4" fill="#c49a42"/>
        <rect x="5" y="12" width="18" height="34" rx="4" fill="none" stroke="#8a6020" strokeWidth="2"/>
        <rect x="7" y="12" width="5" height="34" fill="rgba(255,255,255,.15)" rx="2"/>
        <circle cx="14" cy="29" r="7" fill="#f0d080" opacity=".85"/>
        <circle cx="14" cy="29" r="16" fill="#f0d080" opacity=".12"/>
        <rect x="3" y="9" width="22" height="5" rx="2" fill="#8a6020"/>
        <rect x="9" y="44" width="10" height="5" rx="2" fill="#8a6020"/>
      </g>}
      {/* empty hint */}
      {placed.length===0&&<text x="230" y="105" textAnchor="middle" fill="rgba(140,100,50,.32)" fontSize="14" fontFamily="Quicksand,sans-serif">Decorate your cabin and unlock items below!</text>}
      <rect x="0" y="190" width="460" height="10" fill="rgba(0,0,0,.07)"/>
    </svg>
  )
}

// ── Sailor Customization Section ──────────────────────────────────────────────

type AvatarState = { hat:string; jacket:string; accessory:string; aura:string; companion:string }

function SailorSection({ totalXP, look, onSaveLook, locked, onLocked }:{ totalXP:number; look?:SailLook|null; onSaveLook:(l:SailLook)=>Promise<string|null>; locked:boolean; onLocked:()=>void }) {
  const { t } = useI18n()
  const [avatar, setAvatar] = useState<AvatarState>({ hat:'sailor', jacket:'stripes', accessory:'none', aura:'sparkle', companion:'none' })
  const [activeCategory, setActiveCategory] = useState<keyof typeof AVATAR_OPTIONS>('hats')
  const [placedItems, setPlacedItems] = useState<string[]>(['couch','shelf','teaset'])
  const [purchasedExtras, setPurchasedExtras] = useState<string[]>([])
  const [saveState, setSaveState] = useState<'idle'|'saving'|'saved'|'error'>('idle')
  const [savedJson, setSavedJson] = useState<string|null>(null)
  const snapshot = JSON.stringify({ avatar, placed: placedItems })
  const dirty = savedJson !== snapshot

  // A saved look comes back when someone logs in (only options that really exist are accepted)
  useEffect(()=>{
    if(!look){ setSavedJson(null); return }
    const ok = (key:keyof typeof AVATAR_OPTIONS, v:unknown) => typeof v==='string' && AVATAR_OPTIONS[key].some((o:{id:string})=>o.id===v)
    const next:AvatarState = {
      hat: ok('hats',look.avatar.hat) ? look.avatar.hat : 'sailor',
      jacket: ok('jackets',look.avatar.jacket) ? look.avatar.jacket : 'stripes',
      accessory: ok('accessories',look.avatar.accessory) ? look.avatar.accessory : 'none',
      aura: ok('auras',look.avatar.aura) ? look.avatar.aura : 'sparkle',
      companion: ok('companions',look.avatar.companion) ? look.avatar.companion : 'none',
    }
    const placed = look.placed.filter(id=>CABIN_DECOR.some(d=>d.id===id))
    setAvatar(next); setPlacedItems(placed)
    setSavedJson(JSON.stringify({ avatar: next, placed }))
  },[look])

  async function saveLook() {
    if(locked){ onLocked(); return }
    setSaveState('saving')
    const err = await onSaveLook({ avatar: avatar as unknown as Record<string,string>, placed: placedItems })
    if(err){ setSaveState('error'); return }
    setSavedJson(snapshot); setSaveState('saved')
  }

  const goldAnchors = totalXP
  const lv = xpLevel(totalXP)

  const isUnlocked = (id:string, cost:number, base:boolean) => base || purchasedExtras.includes(id) || goldAnchors >= cost
  const canAfford = (cost:number) => goldAnchors >= cost

  function tryUnlock(id:string, cost:number, base:boolean) {
    if (isUnlocked(id,cost,base)) return
    if (canAfford(cost)) setPurchasedExtras(p=>[...p,id])
  }

  const catLabel: Record<keyof typeof AVATAR_OPTIONS, string> = { hats:'Hat', jackets:'Jacket', accessories:'Accessory', auras:'Aura', companions:'Companion' }
  const catKey: Record<string,keyof AvatarState> = { hats:'hat', jackets:'jacket', accessories:'accessory', auras:'aura', companions:'companion' }

  const nextReward = NEXT_REWARDS.filter(r=>r.cost>goldAnchors).sort((a,b)=>a.cost-b.cost)[0]
  const unlockedItems = [
    ...AVATAR_OPTIONS.auras.filter(i=>!i.baseUnlocked&&isUnlocked(i.id,i.cost,i.baseUnlocked)).map(i=>({label:i.label,type:'Aura',icon:<img src={Shimmer} alt="Shimmer" style={{ width: '40px', height: '16px', verticalAlign: 'middle' }}/>})),
    ...AVATAR_OPTIONS.companions.filter(i=>!i.baseUnlocked&&isUnlocked(i.id,i.cost,i.baseUnlocked)).map(i=>({label:i.label,type:'Companion',icon:i.emoji||<img src={Paw} alt="Paw Icon" style={{ width: '16px', height: '16px', verticalAlign: 'middle'}}/>})),
    ...CABIN_DECOR.filter(i=>!i.baseUnlocked&&isUnlocked(i.id,i.cost,i.baseUnlocked)).map(i=>({label:i.label,type:'Cabin Decor',icon:i.emoji})),
  ]

  const card: React.CSSProperties = { background:'rgba(255,255,255,.82)', border:'1.5px solid rgba(154,179,202,.2)', borderRadius:20, padding:24, backdropFilter:'blur(12px)', boxShadow:'0 4px 24px rgba(44,74,92,.07)' }

  return (
    <section id="sailor" style={{position:'relative',background:'linear-gradient(180deg,#f8f3ee 0%,#f2ede8 50%,#ede8e2 100%)',padding:'100px 24px 130px',overflow:'hidden'}}>
      <div style={{maxWidth:1100,margin:'0 auto',position:'relative',zIndex:2}}>
        {/* Header */}
        <div style={{textAlign:'center',marginBottom:52}}>
          <div style={{fontSize:12,letterSpacing:'.2em',color:'#c49a42',textTransform:'uppercase',fontWeight:700,marginBottom:14}}>{t("Your Sailor & Ship")}</div>
          <h2 className="font-display" style={{fontSize:'clamp(28px,5vw,50px)',fontWeight:400,color:'#2c4a5c',marginBottom:16,lineHeight:1.2}}>{t("Customize Your")} <em style={{fontStyle:'italic'}}>{t("Journey")}</em></h2>
          <p style={{fontSize:16,color:'#6a8a98',lineHeight:1.7,maxWidth:540,margin:'0 auto'}}>
            <Emo>{t("Unlock rewards, decorate your cabin, and collect companions as you progress. Everything is safe and cozy! ♡")}</Emo>
          </p>
        </div>

        {/* Save bar */}
        <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:14,flexWrap:'wrap',marginBottom:22}}>
          <button onClick={saveLook} disabled={saveState==='saving'||(!locked&&!dirty)} style={{background:(!locked&&!dirty)?'rgba(154,179,202,.3)':'linear-gradient(135deg,#9AB3CA,#7a9ab0)',color:(!locked&&!dirty)?'#5a7a92':'white',border:'none',borderRadius:50,padding:'11px 28px',fontSize:14,fontWeight:800,cursor:(!locked&&!dirty)?'default':'pointer',fontFamily:'Quicksand,sans-serif'}}>
            {saveState==='saving' ? '…' : (!locked&&!dirty&&savedJson) ? '✓ '+t('Saved') : t('Save my sailor and cabin')}
          </button>
          <span role="status" style={{fontSize:13,color:saveState==='error'?'#8a5a5a':'#6a8a98'}}>
            {saveState==='error' ? t('Could not save. Please try again.') : locked ? t('Create a free account to save your look.') : dirty ? t('You have changes that are not saved yet.') : savedJson ? t('Your look is saved to your account.') : ''}
          </span>
        </div>

        <div className="sailor-grid" style={{display:'grid',gridTemplateColumns:'1fr 320px',gap:20,marginBottom:20}}>
          {/* Avatar card */}
          <Card calm index={0} style={card}>
            <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:20}}>
              <div style={{fontWeight:700,fontSize:16,color:'#2c4a5c'}}>{t("Sailor Avatar")}</div>
              <div style={{background:'rgba(196,154,66,.15)',color:'#8a6020',padding:'5px 14px',borderRadius:50,fontSize:12,fontWeight:700,border:'1px solid rgba(196,154,66,.3)'}}>{t("Edit")}</div>
            </div>
            <div className="avatar-grid" style={{display:'grid',gridTemplateColumns:'180px 1fr',gap:20,alignItems:'start'}}>
              {/* Avatar display */}
              <div style={{background:'linear-gradient(135deg,rgba(198,221,237,.25),rgba(224,216,208,.3))',borderRadius:16,padding:'16px 8px',minHeight:220,display:'flex',alignItems:'center',justifyContent:'center'}}>
                <AvatarSVG hat={avatar.hat} jacket={avatar.jacket} accessory={avatar.accessory} aura={avatar.aura} companion={avatar.companion}/>
              </div>
              {/* Category selectors */}
              <div>
                {/* Category tabs */}
                <div style={{display:'flex',flexWrap:'wrap',gap:6,marginBottom:14}}>
                  {(Object.keys(AVATAR_OPTIONS) as Array<keyof typeof AVATAR_OPTIONS>).map(cat=>(
                    <button key={cat} onClick={()=>setActiveCategory(cat)} style={{padding:'11px 16px',minHeight:44,borderRadius:50,fontSize:13,fontWeight:700,border:`1.5px solid ${activeCategory===cat?'#9AB3CA':'rgba(154,179,202,.25)'}`,background:activeCategory===cat?'rgba(154,179,202,.18)':'transparent',color:activeCategory===cat?'#3a5a72':'#6a8a98',cursor:'pointer',transition:'all .2s',fontFamily:'Quicksand,sans-serif'}}>
                      {t(catLabel[cat])}
                    </button>
                  ))}
                </div>
                {/* Options grid */}
                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>
                  {AVATAR_OPTIONS[activeCategory].map((item: { id:string; label:string; cost:number; baseUnlocked:boolean; color?:string; emoji?:string | React.JSX.Element })=>{
                    const unlocked = isUnlocked(item.id, item.cost, item.baseUnlocked)
                    const stateKey = catKey[activeCategory]
                    const selected = avatar[stateKey] === item.id
                    return (
                      <button key={item.id} onClick={()=>{ if(unlocked) setAvatar(a=>({...a,[stateKey]:item.id})); else tryUnlock(item.id,item.cost,item.baseUnlocked) }}
                        style={{display:'flex',alignItems:'center',gap:10,padding:'10px 12px',borderRadius:12,border:`1.5px solid ${selected?'#9AB3CA':unlocked?'rgba(154,179,202,.2)':'rgba(154,179,202,.12)'}`,background:selected?'rgba(154,179,202,.18)':unlocked?'rgba(255,255,255,.7)':'rgba(240,235,230,.5)',cursor:unlocked?'pointer':'not-allowed',opacity:unlocked?1:.7,transition:'all .2s',fontFamily:'Quicksand,sans-serif',textAlign:'left'}}>
                        {item.color ? <div style={{width:18,height:18,borderRadius:'50%',background:item.color,border:'1.5px solid rgba(0,0,0,.08)',flexShrink:0}}/> : <span style={{fontSize:14,flexShrink:0,display:'flex',alignItems:'center',justifyContent:'center',width:isValidElement(item.emoji)?30:20}}>{withSize(item.emoji||'✦',30)}</span>}
                        <div style={{flex:1,minWidth:0}}>
                          <div style={{fontSize:12,fontWeight:700,color:selected?'#2c4a5c':'#4a6a82',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}><Emo>{t(item.label)}</Emo></div>
                          {!unlocked&&<div style={{fontSize:10,color:'#c49a42',fontWeight:600,display:'flex',alignItems:'center',gap:4}}>
                          <ArtIcon src={Lock} alt="Lock" canvas={[502,274]} bbox={[177,37,324,237]} size={16} />
                           {item.cost} 
                           <ArtIcon src={Anchor} alt="Anchor" canvas={[498,272]} bbox={[163,29,334,242]} size={16} />
                           </div>}
                          {selected&&<div style={{fontSize:10,color:'#7a9ab0',fontWeight:600}}>{t("Equipped")}</div>}
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          </Card>

          {/* Rewards panel */}
          <div style={{display:'flex',flexDirection:'column',gap:16}}>
            <Card calm index={1} style={card}>
              <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:16}}>
                <div style={{fontWeight:700,fontSize:15,color:'#2c4a5c'}}>{t("Rewards & Inventory")}</div>
                <div style={{background:'rgba(154,179,202,.2)',color:'#3a5a72',padding:'4px 12px',borderRadius:50,fontSize:11,fontWeight:700}}>{t("Open")}</div>
              </div>
              {/* Stats */}
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,marginBottom:16}}>
                <div style={{background:'rgba(248,243,238,.8)',borderRadius:12,padding:'12px 14px'}}>
                  <div style={{fontSize:11,color:'#8a9aa8',marginBottom:4}}>{t("Currency")}</div>
                  <div style={{fontSize:22,fontWeight:800,color:'#2c4a5c'}}><Odometer value={goldAnchors}/></div>
                  <div style={{fontSize:11,color:'#8a9aa8'}}>{t("Gold Anchors")}</div>
                </div>
                <div style={{background:'rgba(248,243,238,.8)',borderRadius:12,padding:'12px 14px'}}>
                  <div style={{fontSize:11,color:'#8a9aa8',marginBottom:4}}>{t("Level")}</div>
                  <div style={{fontSize:22,fontWeight:800,color:'#2c4a5c'}}>{lv.icon}</div>
                  <div style={{fontSize:11,color:'#8a9aa8'}}>{t(lv.rank)}</div>
                </div>
              </div>
              {/* Unlocked items */}
              {unlockedItems.length > 0 && (
                <>
                  <div style={{fontSize:12,fontWeight:700,color:'#6a8a98',marginBottom:10,letterSpacing:'.06em',textTransform:'uppercase'}}>{t("Unlocked Items")}</div>
                  <div style={{display:'flex',flexDirection:'column',gap:8,marginBottom:16}}>
                    {unlockedItems.slice(0,4).map((it,i)=>(
                      <div key={i} style={{display:'flex',alignItems:'center',gap:10,padding:'8px 12px',background:'rgba(248,243,238,.7)',borderRadius:10}}>
                        <div style={{width:32,height:32,borderRadius:8,background:'rgba(198,221,237,.3)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:15,flexShrink:0}}>{withSize(it.icon,26)}</div>
                        <div><div style={{fontSize:13,fontWeight:600,color:'#2c4a5c'}}>{t(it.label)}</div><div style={{fontSize:11,color:'#8a9aa8'}}>{t(it.type)}</div></div>
                      </div>
                    ))}
                  </div>
                </>
              )}
              {unlockedItems.length === 0 && (
                <div style={{fontSize:13,color:'#8a9aa8',marginBottom:16,lineHeight:1.5}}>{t("Complete quests to earn Gold Anchors and unlock items!")}</div>
              )}
              {/* Next reward */}
              {nextReward && (
                <div style={{background:'rgba(248,243,238,.8)',borderRadius:14,padding:'14px'}}>
                  <div style={{fontSize:12,fontWeight:700,color:'#6a8a98',marginBottom:8}}>{t("Next Reward")}</div>
                  <div style={{fontSize:13,color:'#2c4a5c',marginBottom:10,display:'flex',flexWrap:'wrap',alignItems:'center',gap:5}}><NumText text={t("Earn {n} more",{n:mark('n')})} nums={{n:nextReward.cost - goldAnchors}}/> <img src={AnchorImage} alt="Anchor Image" style={{ width: '20px', height: '14px', verticalAlign: 'middle' }} /> {t('to unlock "{item}"',{item:t(nextReward.label)})}</div>
                  <div style={{height:8,borderRadius:8,background:'rgba(154,179,202,.2)',overflow:'hidden'}}>
                    <div style={{height:'100%',borderRadius:8,background:'linear-gradient(90deg,#c49a42,#f0d080)',width:`${Math.min(100,(goldAnchors/nextReward.cost)*100)}%`,transition:'width .5s ease'}}/>
                  </div>
                </div>
              )}
              {!nextReward && goldAnchors > 0 && (
                <div style={{background:'rgba(196,154,66,.08)',border:'1px solid rgba(196,154,66,.3)',borderRadius:12,padding:'12px',fontSize:13,color:'#8a6020',fontWeight:600,textAlign:'center'}}> <Icon name="trophy" size={30} label="Trophy"/>
                 {t("All items unlocked! You are a Captain!")}</div>
              )}
            </Card>
          </div>
        </div>

        {/* Cabin card */}
        <Card calm index={2} style={card}>
          <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:16}}>
            <div style={{fontWeight:700,fontSize:16,color:'#2c4a5c'}}>{t("Boat Cabin Interior")}</div>
            <div style={{background:'rgba(154,179,202,.18)',color:'#3a5a72',padding:'5px 14px',borderRadius:50,fontSize:12,fontWeight:700,border:'1px solid rgba(154,179,202,.28)'}}>{t("Decorate")}</div>
          </div>
          <CabinInteriorSVG placed={placedItems}/>
          {/* Decor items */}
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(140px,1fr))',gap:10,marginTop:16}}>
            {CABIN_DECOR.map(item=>{
              const unlocked = isUnlocked(item.id, item.cost, item.baseUnlocked)
              const isPlaced = placedItems.includes(item.id)
              return (
                <button key={item.id} onClick={()=>{
                  if(!unlocked){ tryUnlock(item.id,item.cost,item.baseUnlocked); return }
                  setPlacedItems(p=>isPlaced?p.filter(x=>x!==item.id):[...p,item.id])
                }} style={{display:'flex',alignItems:'center',gap:10,padding:'10px 14px',borderRadius:12,border:`1.5px solid ${isPlaced?'#9AB3CA':unlocked?'rgba(154,179,202,.2)':'rgba(154,179,202,.12)'}`,background:isPlaced?'rgba(154,179,202,.15)':unlocked?'rgba(255,255,255,.8)':'rgba(240,235,230,.6)',cursor:unlocked?'pointer':'not-allowed',opacity:unlocked?1:.65,transition:'all .2s',fontFamily:'Quicksand,sans-serif',textAlign:'left'}}>
                  <span style={{fontSize:18}}>{item.emoji}</span>
                  <div style={{flex:1}}>
                    <div style={{fontSize:13,fontWeight:700,color:isPlaced?'#2c4a5c':'#4a6a82'}}>{t(item.label)}</div>
                    {!unlocked&&<div style={{fontSize:10,color:'#c49a42',fontWeight:600,display:'flex',alignItems:'center',gap:4}}><ArtIcon src={Lock} alt="Lock" canvas={[502,274]} bbox={[177,37,324,237]} size={16} /> {item.cost} <ArtIcon src={AnchorImage} alt="AnchorImage" canvas={[447,244]} bbox={[130,3,316,240]} size={16} /></div>}
                    {unlocked&&isPlaced&&<div style={{fontSize:10,color:'#7a9ab0',fontWeight:600}}>{t("Placed ✓")}</div>}
                  </div>
                </button>
              )
            })}
          </div>
        </Card>
      </div>
      <Waves h={110} c1="#ede8e2" c2="#E0D8D0" c3="#C6DDED"/>
    </section>
  )
}

// ── Page sections ─────────────────────────────────────────────────────────────

function HeroSection({ onEnter, destination }:{onEnter:()=>void; destination:string|null}) {
  const { t } = useI18n()
  const [entered, setEntered] = useState(false)
  const dest = DESTINATIONS.find(d=>d.id===destination)
  return (
    <section id="hero" style={{minHeight:'100vh',position:'relative',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',overflow:'hidden',background:'linear-gradient(180deg,#dfeaeb 0%,rgb(168, 200, 221) 24%,#b8cedd 52%,#C6DDED 76%,#dfeaeb 100%)'}}>
      <Stars/>
      <Drift speed={0.12}><div style={{position:'absolute',top:72,right:128,width:52,height:52,borderRadius:'50%',background:'rgba(248,243,238,.88)',boxShadow:'0 0 38px 14px rgba(248,243,238,.28)'}}/></Drift>
      <Drift speed={0.2}>{[{t:80,l:'12%',w:220,h:60,d:'0s'},{t:108,l:'36%',w:300,h:80,d:'2s'},{t:62,r:'18%',w:180,h:55,d:'4s'}].map((c,i)=>(
        <div key={i} className="animate-drift-cloud" style={{position:'absolute',top:c.t,left:(c as any).l,right:(c as any).r,width:c.w,height:c.h,borderRadius:50,background:'rgba(198,221,237,.22)',filter:'blur(22px)',animationDelay:c.d}}/>
      ))}</Drift>
      {dest&&(
        <div className="animate-fade-in-up" style={{position:'absolute',top:100,left:40,background:'rgba(255,255,255,.18)',border:'1px solid rgba(255,255,255,.35)',borderRadius:50,padding:'8px 20px',backdropFilter:'blur(10px)',display:'flex',alignItems:'center',gap:8}}>
          <SmallFlag flag={dest.flag} size={36} fit="cover"/>
          <span style={{fontSize:13,fontWeight:700,color:'white',letterSpacing:'.05em'}}>{t("Sailing to {place}",{place:t(dest.label)})}</span>
        </div>
      )}
      <Drift speed={0.32}><div className="hero-ship" style={{position:'absolute',bottom:'28%',left:'50%',transform:'translateX(-50%)'}}><ShipSVG size={130}/></div></Drift>
      <Drift speed={0.5}><div style={{position:'absolute',bottom:'38%',left:'11%',opacity:.35}}><JellySVG color="#C6DDED" size={38}/></div>
      <div style={{position:'absolute',bottom:'44%',right:'15%',opacity:.28}}><JellySVG color="#dfeaeb" size={30}/></div></Drift>
      <HeroFade style={{textAlign:'center',zIndex:2,padding:'0 24px',maxWidth:680}}>
        <Enter order={0} style={{fontSize:12,letterSpacing:'.22em',color:'rgba(255,255,255,.85)',textTransform:'uppercase',fontWeight:700,marginBottom:16}}>{t("Your journey. Your pace. Your destination.")}</Enter>
        <Enter as="h1" order={1} className="font-display" style={{fontSize:'clamp(40px,7vw,70px)',fontWeight:300,lineHeight:1.15,color:'white',marginBottom:24}}>
          {t("Chart your course to")} <em style={{fontStyle:'italic',color:'#f0e0a0'}}>{t("brighter waters.")}</em><br/>
        </Enter>
        <Enter as="p" order={2} style={{fontSize:18,color:'rgba(255,255,255,.85)',lineHeight:1.75,marginBottom:40,maxWidth:480,margin:'0 auto 40px'}}>
          {t("A safe haven for teens navigating anorexia and recovery. Choose your favorite destination, read warm letters from survivors, join your crew, find your lighthouse, and sail towards what makes you feel whole.")}
        </Enter>
        <button onClick={()=>{setEntered(true);setTimeout(onEnter,500)}} style={{background:entered?'rgba(255,255,255,.18)':'rgba(255,255,255,.26)',color:'white',border:'1px solid rgba(255,255,255,.5)',borderRadius:50,padding:'16px 40px',fontSize:16,fontWeight:700,cursor:'pointer',letterSpacing:'.05em',transition:'all .3s',fontFamily:'Quicksand,sans-serif',backdropFilter:'blur(8px)', display:'inline-flex', alignItems: 'center', justifyContent:'center', gap:8}}>
          {entered?t("Setting sail…"):<><img src={Anchor} alt="Anchor" style={{ width: '1.8em', height: '1.1em', verticalAlign: 'middle', flexShrink: 0 }} /> {t("Begin the Journey")}</>}
        </button>
      </HeroFade>
      <Waves h={130} c1="#C6DDED" c2="#9AB3CA" c3="#7a9ab0"/>
      <div className="scroll-hint" style={{position:'absolute',bottom:148,left:'50%',transform:'translateX(-50%)',color:'rgba(255,255,255,.55)',fontSize:11,letterSpacing:'.18em',textTransform:'uppercase',textAlign:'center',animation:'bob 2.5s ease-in-out infinite'}}>{t("↓ scroll to sail on")}</div>
    </section>
  )
}

function DestinationSection({ selected, onSelect, progressXp, loggedIn, locked=false, onLocked }:{selected:string|null;onSelect:(id:string)=>void;progressXp:number;loggedIn:boolean;locked?:boolean;onLocked?:()=>void}) {
  const { t } = useI18n()
  const [showMap, setShowMap] = useState(false)
  useEffect(()=>{ if(selected) setShowMap(true) },[selected])
  // Choosing a new place restarts the voyage, so ask first if the boat has already sailed somewhere
  const pick = (id:string) => {
    if(locked){ onLocked?.(); return }   // visitors can look, but need an account to set sail
    if(selected && selected!==id && progressXp>0 && !window.confirm(t("Change destination? Your boat will start the new voyage from the beginning."))) return
    onSelect(id)
  }
  const voyageDests = DESTINATIONS.map(d=>({ id:d.id, label:d.label, lon:d.lon, lat:d.lat, accent:d.accent, flag:<SmallFlag flag={d.flag} size={34} fit="cover"/> }))
  const selDest = voyageDests.find(d=>d.id===selected) ?? null
  const info = selDest ? routeInfo(selDest.id) : null
  const sailedNm = progressXp * NM_PER_XP
  const nf = (n:number)=>Math.round(n).toLocaleString()
  return (
    <section id="destination" style={{position:'relative',background:'linear-gradient(180deg,#dfeaeb 0%,#C6DDED 55%,#9AB3CA 100%)',padding:'100px 24px 130px',overflow:'hidden'}}>
      <OceanLife/>
      <Reveal style={{maxWidth:1000,margin:'0 auto',position:'relative',zIndex:2}}>
        <div style={{textAlign:'center',marginBottom:52}}>
          <div style={{fontSize:12,letterSpacing:'.2em',color:'#4a6a82',textTransform:'uppercase',fontWeight:700,marginBottom:14}}>{t("Where are you sailing?")}</div>
          <h2 className="font-display" style={{fontSize:'clamp(30px,5vw,50px)',fontWeight:400,color:'#2c4a5c',marginBottom:16,lineHeight:1.2}}>{t("Choose your")} <em style={{fontStyle:'italic',color:'#5a7a92'}}>{t("destination")}</em></h2>
          <p style={{fontSize:16,color:'#6a8a98',lineHeight:1.7,maxWidth:460,margin:'0 auto'}}>{t("Recovery is a journey toward somewhere beautiful. Pick the place that calls to your heart.")}</p>
          {locked&&<VisitorNote text={t('Create a free account to choose your destination and set sail. You can look at every place first!')} onLogin={()=>onLocked?.()}/>}
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(188px,1fr))',gap:14,marginBottom:48}}>
          {DESTINATIONS.map((d,i)=>(
            <Card index={i} key={d.id} className={`dest-card ${selected===d.id?'chosen':''}`} style={{background:selected===d.id?d.color:'rgba(248,243,238,.75)',borderRadius:20,padding:'22px 18px',textAlign:'center',backdropFilter:'blur(8px)'}} onClick={()=>pick(d.id)} role="button" tabIndex={0} onKeyDown={e=>{if(e.key==='Enter')onSelect(d.id)}}>
              <div style={{height:82,display:'flex',alignItems:'center',justifyContent:'center',marginBottom:12}}><DestPic id={d.id} flag={d.flag}/></div>
              <div style={{fontWeight:700,fontSize:15,color:'#2c4a5c',marginBottom:6}}>{t(d.label)}</div>
              <div style={{fontSize:13,color:'#6a8a98',lineHeight:1.55}}>{t(d.tagline)}</div>
              {selected===d.id&&<div style={{marginTop:10,fontSize:11,fontWeight:700,color:d.accent,letterSpacing:'.1em',textTransform:'uppercase'}}>
              <Icon name="anchor" size={16}/> {t("Your destination")}</div>}
            </Card>
          ))}
        </div>
        {showMap&&selDest&&info&&(
          <div className="animate-fade-in-up">
            <div style={{fontSize:12,fontWeight:700,color:'#4a6a82',letterSpacing:'.08em',textTransform:'uppercase',marginBottom:16,display:'flex',alignItems:'center',gap:8}}>
              <span style={{flex:1,height:1,background:'rgba(74,106,130,.25)',display:'block'}}/> {t("Your eagle-eye view")} <span style={{flex:1,height:1,background:'rgba(74,106,130,.25)',display:'block'}}/>
            </div>
            <VoyagePanel key={selDest.id} dest={selDest} sailedNm={sailedNm} loggedIn={loggedIn}/>
            <div style={{fontSize:12,fontWeight:700,color:'#4a6a82',letterSpacing:'.08em',textTransform:'uppercase',margin:'44px 0 16px',display:'flex',alignItems:'center',gap:8}}>
              <span style={{flex:1,height:1,background:'rgba(74,106,130,.25)',display:'block'}}/> {t("Your voyage map")} <span style={{flex:1,height:1,background:'rgba(74,106,130,.25)',display:'block'}}/>
            </div>
            <div style={{borderRadius:20,overflow:'hidden',border:'1.5px solid rgba(154,179,202,.4)',boxShadow:'inset 0 0 50px rgba(44,74,92,.1)'}}>
              <VoyageMap dest={selDest} sailedNm={sailedNm} all={voyageDests}/>
              <div style={{padding:'16px 24px',background:'rgba(248,243,238,.9)',borderTop:'1px solid rgba(154,179,202,.2)',display:'flex',flexWrap:'wrap'}}>
                {(()=>{ const d=DESTINATIONS.find(x=>x.id===selDest.id)!; return [
                  {icon:<Icon name="map" size={18}/>,label:t('Distance'),val:<NumText text={t('{n} nm',{n:mark('n')})} nums={{n:info.total}}/>},
                  {icon:<Icon name="boat" size={18}/>,label:t('Sailing time'),val:<NumText text={t('about {n} days',{n:mark('n')})} nums={{n:daysAtSteadyPace(info)}}/>},
                  {icon:<Icon name="shimmer" size={18}/>,label:t('Seas'),val:t(d.seas)},
                  {icon:<Icon name="wave2" size={18}/>,label:t('Vibe'),val:t(d.vibe)},
                ] })().map((st,i)=>(
                  <div key={i} style={{flex:'1 1 130px',padding:'6px 16px',borderRight:i<3?'1px solid rgba(154,179,202,.18)':'none'}}>
                    <div style={{fontSize:12,color:'#6a8a98',marginBottom:3}}>{st.icon} {st.label}</div>
                    <div style={{fontSize:13,fontWeight:700,color:'#2c4a5c'}}>{st.val}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Reveal>
      <Waves h={110} c1="#9AB3CA" c2="#7a9ab0" c3="#5a7a92"/>
    </section>
  )
}

// Shown to visitors who are not logged in: they can look around, but anything that saves needs an account.
function VisitorNote({ text, onLogin }:{text:string;onLogin:()=>void}) {
  const { t } = useI18n()
  return (
    <div role="note" style={{maxWidth:560,margin:'0 auto 32px',display:'flex',alignItems:'center',justifyContent:'center',gap:12,flexWrap:'wrap',background:'rgba(196,154,66,.12)',border:'1px solid rgba(196,154,66,.3)',borderRadius:18,padding:'12px 18px'}}>
      <span style={{fontSize:14,color:'#5a4020',lineHeight:1.5,textAlign:'left',flex:'1 1 240px'}}><Icon name="lock"/> {text}</span>
      <button onClick={onLogin} style={{background:'linear-gradient(135deg,#9AB3CA,#7a9ab0)',color:'white',border:'none',borderRadius:50,padding:'9px 20px',fontSize:13,fontWeight:800,cursor:'pointer',fontFamily:'Quicksand,sans-serif'}}>{t("Log in or sign up")}</button>
    </div>
  )
}

function QuestSection({ totalXP, onXP, savedCompleted, onCompletedChange, locked=false, onLocked, userId }:{userId?:string;totalXP:number;onXP:(xp:number)=>void;savedCompleted?:string[];onCompletedChange?:(ids:string[],gained:number)=>void;locked?:boolean;onLocked?:()=>void}) {
  const { t, lang } = useI18n()
  const extras = useDailyExtras()
  const [completed, setCompleted] = useState<Set<string>>(new Set())
    useEffect(()=>{ if(savedCompleted) setCompleted(new Set(savedCompleted)) },[savedCompleted])
  // New quests every day. If the page is left open past midnight, switch to the new day's list.
  const [day,setDay] = useState(todayKey())
  const saveRef = useRef(onCompletedChange); saveRef.current = onCompletedChange
  useEffect(()=>{
    let last = todayKey()
    const t = setInterval(()=>{ const d = todayKey(); if(d!==last){ last=d; setDay(d); setCompleted(new Set()); saveRef.current?.([],0) } },30000)
    return ()=>clearInterval(t)
  },[])
  const [floats, setFloats] = useState<{id:number;x:number;y:number;val:number}[]>([])
  const [showConfetti, setShowConfetti] = useState(false)
  const fid = useRef(0)
  const cats = pickDaily(day, QUEST_CATS, extras)
  // 'done' only counts quests that are on screen today, so a changed list can never confuse it
  const everyDone = (set:Set<string>) => cats.every(c=>c.quests.every(q=>set.has(q.id)))
  const allDone = everyDone(completed)

  // Tapping a task asks a short question first. The task only counts once a few words are written.
  const [pending,setPending] = useState<{q:Quest;el:HTMLElement|null}|null>(null)
  function toggle(q:Quest, el:HTMLElement|null) {
    if(locked){ onLocked?.(); return }   // visitors can look, but need an account to tick tasks off
    if(completed.has(q.id)) return
    setPending({q,el})
  }
  function finish(answer:string) {
    if(!pending) return
    const {q,el}=pending; const qid=q.id, xp=q.xp
    setPending(null)
    if(completed.has(qid)) return
    if(userId) saveReflection(userId,{id:qid,text:q.text},answer,day).catch(()=>{})  // best effort: the task counts even if saving fails
    const next=new Set(completed); next.add(qid)
    setCompleted(next); onXP(xp); onCompletedChange?.([...next],xp)
    { const b=el&&el.isConnected?el.getBoundingClientRect():null; burstConfetti(b?Math.min(b.right-40,innerWidth-40):undefined, b?b.top+b.height/2:undefined) }
    if(el&&el.isConnected){ const r=el.getBoundingClientRect(),pr=el.closest('section')!.getBoundingClientRect(); setFloats(f=>[...f,{id:fid.current++,x:r.right-pr.left,y:r.top-pr.top,val:xp}]); setTimeout(()=>setFloats(f=>f.slice(1)),1000) }
    if(everyDone(next)){ setTimeout(()=>setShowConfetti(true),200); setTimeout(()=>setShowConfetti(false),3000) }
  }

  const lv=xpLevel(totalXP); const pct=Math.min(100,(totalXP/MAX_XP)*100)
  const earnedBadges=BADGES.filter(b=>totalXP>=b.xp)

  return (
    <section id="quests" style={{position:'relative',background:'linear-gradient(180deg,#f8f3ee 0%,#E0D8D0 50%,#dfeaeb 100%)',padding:'100px 24px 130px',overflow:'hidden'}}>
      {showConfetti&&<Confetti/>}
      {pending&&<ReflectionModal questText={pending.q.translations?.[lang]||t(pending.q.text)} prompt={promptFor(pending.q)} onSubmit={finish} onCancel={()=>setPending(null)}/>}
      {floats.map(f=><div key={f.id} className="xp-float" style={{left:f.x+8,top:f.y}}>+{f.val} XP</div>)}
      <Reveal style={{maxWidth:960,margin:'0 auto',position:'relative',zIndex:2}}>
        <div style={{textAlign:'center',marginBottom:52}}>
          <div style={{fontSize:12,letterSpacing:'.2em',color:'#5a7a82',textTransform:'uppercase',fontWeight:700,marginBottom:14}}>{t("Ship's quest log")}</div>
          <h2 className="font-display" style={{fontSize:'clamp(30px,5vw,50px)',fontWeight:400,color:'#2c4a5c',marginBottom:16,lineHeight:1.2}}>{t("Daily")} <em style={{fontStyle:'italic',color:'#7a6a5a'}}>{t("Voyage Tasks")}</em></h2>
          <p style={{fontSize:16,color:'#6a8a98',lineHeight:1.7,maxWidth:480,margin:'0 auto 36px'}}>{t("Small acts of self-care are how you sail towards your destination. Each task earns XP, which also become Gold Anchors to spend on your sailor and cabin.")}</p>
          {locked&&<VisitorNote text={t('Create a free account to tick off tasks, earn XP and save your progress. You can look around as much as you like!')} onLogin={()=>onLocked?.()}/>}
          {!locked&&userId&&<div style={{marginBottom:18}}><JournalButton/></div>}
          <div style={{maxWidth:480,margin:'0 auto',background:'rgba(255,255,255,.7)',borderRadius:20,padding:'20px 28px',border:'1.5px solid rgba(154,179,202,.25)',backdropFilter:'blur(8px)'}}>
            <div className="rank-head" style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:12}}>
              <div style={{display:'flex',alignItems:'center',gap:10}}>
                <span style={{fontSize:22}}>{lv.icon}</span>
                <div><div style={{fontWeight:800,fontSize:16,color:'#2c4a5c'}}>{t(lv.rank)}</div><div style={{fontSize:12,color:'#6a8a98',whiteSpace:'nowrap',display:'flex',alignItems:'center',gap:4}}><span><NumText text={t("{xp} / {max} XP · {gold} Gold Anchors",{xp:mark('xp'),max:mark('max'),gold:mark('gold')})} nums={{xp:totalXP,max:MAX_XP,gold:totalXP}}/></span>
                <span style={{display:'inline-flex',lineHeight:0}}><ArtIcon src={AnchorImage} alt="Anchor" canvas={[447,244]} bbox={[130,3,316,240]} size={16} /></span></div></div>
              </div>
              <div className="rank-badges" style={{display:'flex',gap:8}}>{BADGES.map(b=><div key={b.id} title={t(b.label)} style={{fontSize:20,opacity:earnedBadges.find(e=>e.id===b.id)?1:.22,transition:'opacity .4s'}}>{b.icon}</div>)}</div>
            </div>
            <div style={{height:10,borderRadius:10,background:'rgba(154,179,202,.2)',overflow:'hidden'}}>
              <div style={{height:'100%',borderRadius:10,background:'linear-gradient(90deg,#9AB3CA,#7a9ab0)',width:`${pct}%`,transition:'width .6s cubic-bezier(.4,0,.2,1)'}}/>
            </div>
            {allDone&&<div style={{marginTop:12,fontSize:13,fontWeight:700,color:'#5a7a82',textAlign:'center'}}>
            <img src={Party} alt="Party Icon" style={{ width: '16px', height: '16px', verticalAlign: 'middle', marginRight: '4px' }} />
             {t("All quests complete! You are incredible!")}</div>}
          </div>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(280px,1fr))',gap:20}}>
          {cats.map((cat,ci)=>(
            <Card calm index={ci} key={cat.id} style={{background:'rgba(255,255,255,.72)',borderRadius:20,padding:'24px',border:`1.5px solid ${cat.color}28`,backdropFilter:'blur(8px)'}}>
              <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:6}}>
                <span style={{fontSize:22}}>{cat.icon}</span>
                <div><div style={{fontWeight:800,fontSize:15,color:'#2c4a5c'}}>{t(cat.label)}</div><div style={{fontSize:12,color:'#6a8a98'}}>{t(cat.desc)}</div></div>
              </div>
              <div style={{height:2,borderRadius:2,background:`${cat.color}22`,marginBottom:16}}>
                <div style={{height:'100%',borderRadius:2,background:cat.color,width:`${cat.quests.filter(q=>completed.has(q.id)).length/cat.quests.length*100}%`,transition:'width .5s ease'}}/>
              </div>
              {cat.quests.map(q=>{
                const done=completed.has(q.id)
                return (
                  <div key={q.id} className={`quest-item ${done?'done':''}`} style={{background:done?`${cat.color}12`:'transparent'}} onClick={e=>toggle(q,e.currentTarget)}>
                    <div style={{display:'flex',alignItems:'flex-start',gap:12}}>
                      <div style={{width:24,height:24,borderRadius:8,border:done?`2px solid ${cat.color}`:`2px solid ${cat.color}50`,background:done?cat.color:'transparent',flexShrink:0,display:'flex',alignItems:'center',justifyContent:'center',marginTop:1,transition:'all .3s'}}>
                        {done&&<span className="animate-check-pop" style={{color:'white',fontSize:14,fontWeight:700}}>✓</span>}
                      </div>
                      <div style={{flex:1}}>
                        <div style={{fontSize:14,color:done?'#8a9a98':'#2c4a5c',textDecoration:done?'line-through':'none',lineHeight:1.5,transition:'color .3s'}}>{q.translations?.[lang] || t(q.text)}</div>
                        <div style={{fontSize:11,fontWeight:700,color:done?'#9aaab0':cat.color,marginTop:3}}>{t("+{xp} XP · +{xp} Gold Anchors",{xp:q.xp})} 
                        <span style={{marginLeft:4,verticalAlign:'middle',display:'inline-block',lineHeight:0}}><ArtIcon src={AnchorImage} alt="Anchor" canvas={[447,244]} bbox={[130,3,316,240]} size={14} /></span>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </Card>
          ))}
        </div>
        <GumballMachine/>
      </Reveal>
      <Waves h={110} c1="#dfeaeb" c2="#C6DDED" c3="#9AB3CA"/>
    </section>
  )
}

// ── Decorations for the Notebook and Comment box sections (hidden behind the cards, so they never get in the way) ──
const SIDE_ONLY = '@media(max-width:900px){.deco-side{display:none}}'

function NotebookDecor() {
  const clouds=[{t:46,l:'8%',w:240,h:60,d:'0s'},{t:90,l:'60%',w:300,h:70,d:'2s'},{t:30,r:'6%',w:190,h:55,d:'4s'}]
  return (
    <div aria-hidden style={{position:'absolute',inset:0,pointerEvents:'none',overflow:'hidden'}}>
      <style>{SIDE_ONLY}</style>
      {clouds.map((c,i)=><div key={i} className="animate-drift-cloud" style={{position:'absolute',top:c.t,left:(c as any).l,right:(c as any).r,width:c.w,height:c.h,borderRadius:50,background:'rgba(198,221,237,.5)',filter:'blur(20px)',animationDelay:c.d}}/>)}
      <OceanLife/>
      <div className="deco-side" style={{position:'absolute',bottom:62,left:'6%'}}><ShipSVG size={120}/></div>
      <div className="deco-side" style={{position:'absolute',top:'30%',right:'7%',opacity:.75}}><JellySVG color="#9AB3CA" size={54}/></div>
      <div className="deco-side" style={{position:'absolute',top:'52%',left:'7%',opacity:.6}}><JellySVG color="#C6DDED" size={38}/></div>
    </div>
  )
}

function CommentDecor() {
  return (
    <div aria-hidden style={{position:'absolute',inset:0,pointerEvents:'none',overflow:'hidden'}}>
      <style>{SIDE_ONLY}</style>
      <div style={{position:'absolute',top:36,right:'10%',width:64,height:64,borderRadius:'50%',background:'rgba(240,200,120,.55)',boxShadow:'0 0 50px 22px rgba(240,200,120,.25)'}}/>
      {[{t:60,l:'10%',w:220,h:55,d:'0s'},{t:30,l:'42%',w:260,h:60,d:'3s'}].map((c,i)=><div key={i} className="animate-drift-cloud" style={{position:'absolute',top:c.t,left:c.l,width:c.w,height:c.h,borderRadius:50,background:'rgba(198,221,237,.5)',filter:'blur(20px)',animationDelay:c.d}}/>)}
      <div className="deco-side" style={{position:'absolute',bottom:50,right:'8%'}}><ShipSVG size={96}/></div>
      <div className="deco-side animate-bob" style={{position:'absolute',bottom:52,left:'9%',width:34,height:90}}>
        <div style={{transform:'scale(.5) rotate(68deg)',transformOrigin:'top left',marginLeft:60}}><BottleBodySVG color="#9AB3CA" id={9001} open/></div>
      </div>
      <div style={{position:'absolute',inset:0}}>
        <div className="fish-r" style={{top:'78%',animationDuration:'30s'}}><FishSVG color="#7a9ab0" size={22}/></div>
        <div className="fish-l" style={{top:'86%',animationDuration:'24s',animationDelay:'8s'}}><FishSVG color="#8a9a80" size={18} flip/></div>
      </div>
    </div>
  )
}

function StormSection() {
  const { t } = useI18n()
  return (
    <section id="storm" style={{position:'relative',background:'linear-gradient(180deg,#dbded9 0%,#C6DDED 45%,#daded9 100%)',padding:'120px 24px',overflow:'hidden'}}>
      <RainDrops n={22}/>
      <div className="deco-side" style={{position:'absolute',right:'8%',top:'18%',opacity:.3}}><ShipSVG stormy size={100}/></div>
      <div style={{maxWidth:820,margin:'0 auto',position:'relative',zIndex:2}}>
        <div style={{fontSize:12,letterSpacing:'.2em',color:'#9AB3CA',textTransform:'uppercase',fontWeight:700,marginBottom:16}}>{t("Your voyage ahead")}</div>
        <h2 className="font-display" style={{fontSize:'clamp(30px,5vw,52px)',fontWeight:400,color:'#5a7a92',marginBottom:24,lineHeight:1.2}}>
          {t("Your dream shore is waiting.")}<br/><em style={{fontStyle:'italic',color:'#fff'}}>{t("And it's a beautiful place to be.")}</em>
        </h2>
        <p style={{fontSize:17,color:'#5a7a92',lineHeight:1.8,marginBottom:56,maxWidth:600}}>
          {t("Anorexia is not a choice or a phase. It is a serious illness that affects your mind, body, and spirit. If you are struggling, you are not alone, and you are not broken. You are sailing through one of the hardest storms there is.")}
        </p>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))',gap:20,marginBottom:52}}>


          {[{stat:'Millions',label:'of young people live with an eating disorder. You are not alone',icon:<img src={Wave} alt="Wave" style={STAT_ICON} />},{stat:'Treatable',label:'with the right support, full recovery is possible',icon: <img src={Anchor} alt="Anchor" style={STAT_ICON} />},{stat:'Right now',label:'is the right time to reach out',icon: <img src={Sunset} alt="Sunset" style={STAT_ICON} />}].map((it,i)=>(
            <Card index={i} key={it.stat} style={{background:'#fff',border:'1px solid rgba(198,221,237,.18)',borderRadius:16,padding:'26px 20px',textAlign:'center'}}>
              
              
              <div style={{display:'flex',justifyContent:'center',marginBottom:8}}>{it.icon}</div>
              <div className="font-display" style={{fontSize:28,fontWeight:600,color:'#b8892b',marginBottom:8}}>{t(it.stat)}</div>
              <div style={{fontSize:14,color:'#5f7f92',lineHeight:1.5}}>{t(it.label)}</div>
            </Card>
          ))}
        </div>
        <div style={{background:'rgba(198,221,237,.07)',border:'1px solid rgba(198,221,237,.18)',borderLeft:'3px solid #9AB3CA',borderRadius:16,padding:'22px 28px'}}>
          <p style={{fontSize:16,color:'#5a7a92',lineHeight:1.85,margin:0,fontStyle:'italic'}}><Emo>{t("You do not have to have everything figured out to ask for help. You just have to take the next small step. There are people waiting to sail alongside you. ❤︎")}</Emo></p>
        </div>
      </div>
      <Waves h={110} c1="#3a6272" c2="#4a7282" c3="#5a8292"/>
    </section>
  )
}

// Every letter, in a searchable grid, so the page can hold hundreds of letters without crowding
function LetterShelf({ letters, onOpen, onClose }:{letters:typeof LETTERS;onOpen:(l:typeof LETTERS[0])=>void;onClose:()=>void}) {
  const { t, lang } = useI18n()
  const [q,setQ] = useState('')
  const [count,setCount] = useState(24)
  useEffect(()=>{
    const h=(e:KeyboardEvent)=>{ if(e.key==='Escape') onClose() }
    window.addEventListener('keydown',h); const o=document.body.style.overflow; document.body.style.overflow='hidden'
    return ()=>{ window.removeEventListener('keydown',h); document.body.style.overflow=o }
  },[onClose])
  const prev=(l:any)=>l.previewTr?.[lang]||t(l.preview)
  const list=letters.filter(l=>!q.trim()||`${l.name} ${prev(l)}`.toLowerCase().includes(q.trim().toLowerCase()))
  return (
    <div role="dialog" aria-modal="true" aria-label={t("All letters")} onClick={onClose} style={{position:'fixed',inset:0,zIndex:300,background:'rgba(44,74,92,.55)',backdropFilter:'blur(6px)',display:'flex',alignItems:'center',justifyContent:'center',padding:16}}>
      <div onClick={e=>e.stopPropagation()} style={{background:'#f8f3ee',borderRadius:24,width:'min(960px,100%)',maxHeight:'88vh',display:'flex',flexDirection:'column',boxShadow:'0 30px 80px rgba(20,40,60,.4)'}}>
        <div style={{display:'flex',alignItems:'center',gap:12,padding:'18px 22px',borderBottom:'1px solid rgba(154,179,202,.3)',flexWrap:'wrap'}}>
          <div className="font-display" style={{fontSize:24,color:'#2c4a5c',flex:'1 1 auto'}}>{t("All letters")} <span style={{fontSize:15,color:'#6a8a98'}}>({letters.length})</span></div>
          <input value={q} onChange={e=>{setQ(e.target.value);setCount(24)}} placeholder={t("Search letters")} aria-label={t("Search letters")} style={{flex:'1 1 200px',maxWidth:300,padding:'9px 16px',borderRadius:50,border:'1.5px solid rgba(154,179,202,.5)',fontSize:14,fontFamily:'inherit',outline:'none',background:'white'}}/>
          <button onClick={onClose} aria-label={t("Close")} style={{width:38,height:38,borderRadius:'50%',border:'none',background:'rgba(154,179,202,.25)',color:'#3a5a72',fontSize:18,cursor:'pointer'}}>✕</button>
        </div>
        <div style={{overflowY:'auto',padding:22}}>
          {list.length===0 ? <div style={{textAlign:'center',color:'#6a8a98',padding:30}}>{t("No letters match.")}</div> : (
            <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(220px,1fr))',gap:12}}>
              {list.slice(0,count).map(l=>(
                <button key={l.id} onClick={()=>onOpen(l)} style={{textAlign:'left',background:'white',border:'1.5px solid rgba(154,179,202,.3)',borderRadius:16,padding:'14px 16px',cursor:'pointer',fontFamily:'inherit',display:'flex',gap:12,alignItems:'flex-start'}}>
                  <span aria-hidden="true" style={{flexShrink:0,width:14,height:34,borderRadius:'6px 6px 8px 8px',background:l.glassColor,marginTop:2,boxShadow:'inset -3px 0 0 rgba(255,255,255,.25)'}}/>
                  <span><span style={{display:'block',fontSize:14,fontWeight:700,color:'#2c4a5c'}}>{l.name}</span>
                  <span style={{display:'block',fontSize:12.5,color:'#6a8a98',marginTop:3,lineHeight:1.45}}>{prev(l)}</span></span>
                </button>
              ))}
            </div>
          )}
          {list.length>count && <div style={{textAlign:'center',marginTop:18}}><button onClick={()=>setCount(c=>c+24)} style={{padding:'10px 26px',borderRadius:50,border:'1.5px solid rgba(154,179,202,.5)',background:'white',color:'#3a5a72',fontWeight:700,fontSize:14,cursor:'pointer',fontFamily:'inherit'}}>{t("Show more")}</button></div>}
        </div>
      </div>
    </div>
  )
}

function BottlesSection({ user, onLogin }:{user:{id:string;sailor:string}|null;onLogin:()=>void}) {
  const { t } = useI18n()
  const userLetters = useUserLetters()
  const [openLetter, setOpenLetter] = useState<typeof LETTERS[0]|null>(null)
  const [poppingId, setPoppingId] = useState<number|null>(null)
  const [shelf, setShelf] = useState(false)
  const hearts = useHearts(!!user, onLogin)
  const all = useMemo(()=>[...LETTERS,...userLetters],[userLetters])
  // The floating bottles: the newest two community letters first, then a fresh random mix each visit
  const featured = useMemo(()=>{
    const fresh=userLetters.slice(0,2)
    const rest=[...LETTERS,...userLetters.slice(2)].map(l=>({l,r:Math.random()})).sort((a,b)=>a.r-b.r).map(x=>x.l)
    return [...fresh,...rest]
  },[userLetters])
  function handleBottleClick(letter: typeof LETTERS[0]) {
    if(poppingId!==null) return
    setPoppingId(letter.id)
    setTimeout(()=>{ setOpenLetter(letter); setPoppingId(null) },720)
  }
  return (
    <section id="letters" style={{position:'relative',background:'linear-gradient(180deg,#dfeaeb 0%,#C6DDED 45%,#9AB3CA 100%)',padding:'0 24px 110px',overflow:'clip'}}>
      <OceanLife/>
      <FloatingGallery items={featured} render={l=><BottleCard letter={l} onClick={()=>handleBottleClick(l)}/>}>
        <div style={{fontSize:12,letterSpacing:'.2em',color:'#4a6a82',textTransform:'uppercase',fontWeight:700,marginBottom:16}}>{t("Messages from survivors")}</div>
        <h2 className="font-display" style={{fontSize:'clamp(30px,5vw,50px)',fontWeight:400,color:'#2c4a5c',marginBottom:18,lineHeight:1.2}}>{t("Letters in")} <em style={{fontStyle:'italic',color:'#5a7a92'}}>{t("Bottles")}</em></h2>
        <p className="gallery-p" style={{fontSize:16,color:'#6a8a98',lineHeight:1.7,margin:'0 auto 22px'}}>{t("Survivors have sealed their stories in these bottles. Click a bottle, watch the cork fly, and let the letter unfurl.")}</p>
        <div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:10}}>
          <button onClick={()=>setShelf(true)} style={{padding:'12px 28px',borderRadius:50,border:'1.5px solid rgba(90,122,146,.45)',background:'rgba(255,255,255,.7)',color:'#2c4a5c',fontWeight:700,fontSize:14,cursor:'pointer',fontFamily:'inherit',backdropFilter:'blur(6px)'}}>{t("Read all {n} letters",{n:all.length})}</button>
          <WriteLetterButton user={user} onLogin={onLogin}/>
        </div>
      </FloatingGallery>
      <SeabedDecor/>
      {openLetter&&<ScrollModal letter={openLetter} hearts={hearts} onClose={()=>setOpenLetter(null)}/>}
      {shelf&&<LetterShelf letters={all} onClose={()=>setShelf(false)} onOpen={l=>{setShelf(false);handleBottleClick(l)}}/>}
      <Waves h={100} c1="#9AB3CA" c2="#7a9ab0" c3="#5a7a92"/>
    </section>
  )
}

function CrewChatSection({ myName, myColor }:{myName:string;myColor:string}) {
  const { t } = useI18n()
  const [msgs, setMsgs] = useState(SEED_MSGS)
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const idRef = useRef(100)
  const scroll = useCallback(()=>bottomRef.current?.scrollIntoView({behavior:'smooth'}),[])
  useEffect(()=>scroll(),[msgs,scroll])

  function send() {
    const t=input.trim(); if(!t) return
    const now=new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})
    setMsgs(m=>[...m,{id:idRef.current++,sailor:myName,color:myColor,text:t,time:now,isMe:true}])
    setInput('')
    const reply=AUTO_REPLIES[Math.floor(Math.random()*AUTO_REPLIES.length)]
    setTyping(true)
    setTimeout(()=>{ setTyping(false); const rt=new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}); setMsgs(m=>[...m,{id:idRef.current++,sailor:reply.sailor,color:reply.color,text:reply.text,time:rt,isMe:false}]) },1800+Math.random()*1200)
  }

  return (
    <section id="chat" style={{position:'relative',background:'linear-gradient(180deg,#f8f3ee 0%,#E0D8D0 45%,#dfeaeb 100%)',padding:'100px 24px 130px',overflow:'hidden'}}>
      <OceanLife/>
      <Reveal style={{maxWidth:760,margin:'0 auto',position:'relative',zIndex:2}}>
        <div style={{textAlign:'center',marginBottom:44}}>
          <div style={{fontSize:12,letterSpacing:'.2em',color:'#5a7a82',textTransform:'uppercase',fontWeight:700,marginBottom:14}}>Anonymous crew chat</div>
          <h2 className="font-display" style={{fontSize:'clamp(28px,4vw,46px)',fontWeight:400,color:'#2c4a5c',marginBottom:16,lineHeight:1.2}}>You are not sailing <em style={{fontStyle:'italic',color:'#7a6a5a'}}>alone</em></h2>
          <p style={{fontSize:15,color:'#6a8a98',lineHeight:1.7,maxWidth:460,margin:'0 auto 20px'}}>Connect anonymously with others on the same ocean. Every sailor here understands the storm.</p>
          <div style={{display:'inline-flex',alignItems:'center',gap:10,background:'rgba(255,255,255,.65)',border:'1px solid rgba(154,179,202,.25)',borderRadius:50,padding:'8px 20px'}}>
            <div style={{width:10,height:10,borderRadius:'50%',background:myColor,boxShadow:`0 0 8px ${myColor}`}}/>
            <span style={{fontSize:13,fontWeight:700,color:'#2c4a5c'}}>You are: {myName}</span>
          </div>
        </div>
        <div style={{background:'rgba(255,255,255,.65)',border:'1.5px solid rgba(154,179,202,.22)',borderRadius:24,overflow:'hidden',backdropFilter:'blur(12px)',boxShadow:'0 8px 40px rgba(44,74,92,.08)'}}>
          <div style={{padding:'14px 20px',background:'linear-gradient(90deg,rgba(224,216,208,.6),rgba(198,221,237,.6))',borderBottom:'1px solid rgba(154,179,202,.15)',display:'flex',alignItems:'center',gap:10}}>
            <div style={{width:8,height:8,borderRadius:'50%',background:'#6a8a78',boxShadow:'0 0 8px #6a8a78'}}/>
            <span style={{fontSize:13,fontWeight:700,color:'#2c4a5c',letterSpacing:'.05em'}}>{t("Ship's Crew Chat")}</span>
          </div>
          <div style={{height:380,overflowY:'auto',padding:'20px 20px 8px',display:'flex',flexDirection:'column',gap:14}}>
            {msgs.map(msg=>(
              <div key={msg.id} className="chat-msg" style={{display:'flex',flexDirection:msg.isMe?'row-reverse':'row',gap:10,alignItems:'flex-start'}}>
                <div style={{width:34,height:34,borderRadius:'50%',background:`linear-gradient(135deg,${msg.color},rgba(198,221,237,.5))`,flexShrink:0,display:'flex',alignItems:'center',justifyContent:'center',fontSize:14}}><img src={AnchorImage} alt="Anchor Image" style={{ width: '30px', height: '18px' }} /></div>
                <div style={{maxWidth:'72%'}}>
                  <div style={{fontSize:11,color:msg.color,fontWeight:700,marginBottom:4,textAlign:msg.isMe?'right':'left'}}>{msg.sailor}</div>
                  <div style={{background:msg.isMe?`${msg.color}18`:'rgba(255,255,255,.7)',border:msg.isMe?`1px solid ${msg.color}30`:'1px solid rgba(154,179,202,.2)',borderRadius:msg.isMe?'18px 18px 4px 18px':'18px 18px 18px 4px',padding:'10px 14px',fontSize:14,color:'#2c4a5c',lineHeight:1.55}}><Emo>{t(msg.text)}</Emo></div>
                  <div style={{fontSize:10,color:'#9aaab0',marginTop:4,textAlign:msg.isMe?'right':'left'}}>{msg.time}</div>
                </div>
              </div>
            ))}
            {typing&&(
              <div style={{display:'flex',gap:10,alignItems:'center'}}>
                <div style={{width:34,height:34,borderRadius:'50%',background:'rgba(154,179,202,.2)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:14}}><img src={AnchorImage} alt="Anchor Image" style={{ width: '30px', height: '18px' }} /></div>
                <div style={{background:'rgba(255,255,255,.7)',border:'1px solid rgba(154,179,202,.2)',borderRadius:'18px 18px 18px 4px',padding:'10px 16px',display:'flex',gap:5,alignItems:'center'}}>
                  {[0,.2,.4].map((d,i)=><div key={i} className="typing-dot" style={{animationDelay:`${d}s`}}/>)}
                </div>
              </div>
            )}
            <div ref={bottomRef}/>
          </div>
          <div style={{padding:'14px 16px',borderTop:'1px solid rgba(154,179,202,.12)',display:'flex',gap:10,background:'rgba(248,243,238,.4)'}}>
            <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')send()}} placeholder="Send a message to your crew…" maxLength={280} style={{flex:1,background:'rgba(255,255,255,.75)',border:'1.5px solid rgba(154,179,202,.22)',borderRadius:50,padding:'10px 20px',fontSize:14,color:'#2c4a5c',outline:'none',fontFamily:'Quicksand,sans-serif',transition:'border-color .2s'}} onFocus={e=>{e.target.style.borderColor='rgba(154,179,202,.55)'}} onBlur={e=>{e.target.style.borderColor='rgba(154,179,202,.22)'}}/>
            <button onClick={send} disabled={!input.trim()} style={{background:input.trim()?'linear-gradient(135deg,#9AB3CA,#7a9ab0)':'rgba(154,179,202,.18)',color:input.trim()?'white':'#9aaab0',border:'none',borderRadius:50,padding:'10px 22px',fontSize:14,fontWeight:700,cursor:input.trim()?'pointer':'default',fontFamily:'Quicksand,sans-serif',transition:'all .2s'}}>Send <img src={Boat} alt="Boat Icon" style={{ width: '16px', height: '16px', verticalAlign: 'middle', marginLeft: '6px' }} /></button>
          </div>
        </div>
        <p style={{textAlign:'center',fontSize:12,color:'#8a9aaa',marginTop:14,lineHeight:1.6}}><Emo>Peer support run by volunteers, not a substitute for professional help. Be kind ♡</Emo></p>
      </Reveal>
      <Waves h={110} c1="#dfeaeb" c2="#C6DDED" c3="#9AB3CA"/>
    </section>
  )
}

// ── Lighthouse (redesigned with tabs) ────────────────────────────────────────

function LighthouseSection() {
  const { t, lang } = useI18n()
  const [tab, setTab] = useState<'helplines'|'learn'|'quiz'|'resources'|'family'>('helplines')
  const [expanded, setExpanded] = useState<string|null>(null)
  const [activeRes, setActiveRes] = useState<number|null>(null)
  // Quiz state
  const [answers, setAnswers] = useState<Record<number,number>>({})
  const [quizDone, setQuizDone] = useState(false)
  const quizScore = Object.values(answers).reduce((a,b)=>a+b,0)
  const allAnswered = Object.keys(answers).length === QUIZ_QUESTIONS.length

  const tabs: {id:'helplines'|'learn'|'quiz'|'resources'|'family'; label:string; icon:React.ReactNode}[] = [
    {id:'helplines', label:t('Get Help Now'), icon: <TrimImg src={SOS} alt="SOS" h={18}/>},
    {id:'learn',     label:t('Learn'),        icon: <TrimImg src={BookStack} alt='Book Stack' h={18}/>},
    {id:'quiz',      label:t('Self-Check'),   icon: <TrimImg src={Thought} alt='Thought Bubble' h={18}/>},
    {id:'resources', label:t('Resources'),    icon: <TrimImg src={Flashlight} alt='Flashlight' h={18}/>},
    {id:'family',    label:t('For family & friends'), icon: <Emo>🫂</Emo>},
  ]

  function quizResult() {
    if(quizScore<=8)  return { level:'Low Concern',      color:'#6a8a78', bg:'rgba(106,138,120,.1)', border:'rgba(106,138,120,.3)', message:t("It looks like food and body image aren't causing you a lot of distress right now. Great job checking in with yourself, that self-awareness matters."), cta:t('Continue to explore the site and build your crew!') }
    if(quizScore<=18) return { level:'Moderate Concern',  color:'#8a7a50', bg:'rgba(138,122,80,.08)', border:'rgba(138,122,80,.28)', message:t("Some of these patterns are worth paying attention to. You deserve support. It might really help to talk with a trusted adult, school counselor, or one of the helplines on this page."), cta:t('Take a look at the Helplines tab above.') }
    return               { level:'High Concern',         color:'#9a6060', bg:'rgba(154,96,96,.08)', border:'rgba(154,96,96,.25)', message:t("These patterns suggest you might benefit from professional support. Please know this is not a diagnosis, but reaching out to a trusted adult or calling a helpline today could make a real difference."), cta:t('Please see the Helplines tab above. Help is available right now.') }
  }

  return (
    <section id="lighthouse" style={{position:'relative',background:'linear-gradient(180deg,#dfeaeb 0%,#E0D8D0 50%,#f8f3ee 100%)',padding:'120px 24px',overflow:'hidden'}}>
      <div style={{position:'absolute',right:'5%',top:'8%',width:500,height:500,borderRadius:'50%',background:'radial-gradient(circle,rgba(196,154,66,.07) 0%,transparent 70%)',pointerEvents:'none'}}/>
      <Reveal style={{maxWidth:1100,margin:'0 auto',position:'relative',zIndex:2}}>
        {/* Header */}
        <div style={{display:'flex',alignItems:'flex-start',gap:48,marginBottom:52,flexWrap:'wrap'}}>
          <div style={{flex:'1 1 300px'}}>
            <div style={{fontSize:12,letterSpacing:'.2em',color:'#8a7050',textTransform:'uppercase',fontWeight:700,marginBottom:16}}>{t("Your guiding light")}</div>
            <h2 className="font-display" style={{fontSize:'clamp(28px,4vw,46px)',fontWeight:400,color:'#2c4a5c',marginBottom:20,lineHeight:1.2}}><em style={{fontStyle:'italic',color:'#c49a42'}}>{t("The Lighthouse")}</em></h2>
            <p style={{fontSize:16,color:'#6a8a98',lineHeight:1.8,maxWidth:440}}>{t("Learn about anorexia from trusted medical sources, check in with yourself through a gentle self-assessment, and find immediate help if you need it.")}</p>
          </div>
          <div style={{display:'flex',alignItems:'flex-end',gap:20}}>
            <LighthouseSVG/>
            <p style={{fontSize:14,color:'#7a8a7a',fontStyle:'italic',lineHeight:1.65,maxWidth:180,paddingBottom:24}}>{t("\"A lighthouse does not chase ships. It stands steady, casting light so you can find your own way.\"")}</p>
          </div>
        </div>

        {/* Tab nav */}
        <div style={{display:'flex',gap:8,marginBottom:32,flexWrap:'wrap'}}>
          {tabs.map(tb=>(
            <button key={tb.id} onClick={()=>setTab(tb.id)} style={{display:'flex',alignItems:'center',gap:8,padding:'10px 22px',borderRadius:50,fontWeight:700,fontSize:14,border:`1.5px solid ${tab===tb.id?'#9AB3CA':'rgba(154,179,202,.25)'}`,background:tab===tb.id?'rgba(154,179,202,.22)':'rgba(255,255,255,.6)',color:tab===tb.id?'#2c4a5c':'#6a8a98',cursor:'pointer',transition:'all .2s',fontFamily:'Quicksand,sans-serif',backdropFilter:'blur(8px)'}}>
              <span style={{fontSize:16}}>{tb.icon}</span>{tb.label}
              {tb.id==='helplines'&&<span style={{background:'#c84040',color:'white',borderRadius:50,padding:'1px 7px',fontSize:10,fontWeight:800}}>{t("URGENT")}</span>}
            </button>
          ))}
        </div>

        {/* ── HELPLINES tab ── */}
        {tab==='helplines'&&(
          <div>
            {/* Emergency banner */}
            <div className="emerg-banner" style={{background:'rgba(200,64,64,.08)',border:'2px solid rgba(200,64,64,.3)',borderRadius:20,padding:'20px 28px',marginBottom:24,display:'flex',alignItems:'center',gap:20,flexWrap:'wrap'}}>
              <span style={{fontSize:36}}><TrimImg src={Siren} alt="Siren" h={40}/></span>
              <div style={{flex:1}}>
                <div style={{fontWeight:800,fontSize:17,color:'#c84040',marginBottom:6}}>{t("In a medical emergency, call 911 immediately")}</div>
                <div style={{fontSize:14,color:'#7a5050',lineHeight:1.6}}>{t("If you or someone you know is in immediate physical danger, including medical complications from an eating disorder, do not wait. Call emergency services right away.")}</div>
              </div>
              <a href="tel:911" style={{background:'#c84040',color:'white',padding:'12px 28px',borderRadius:50,textDecoration:'none',fontWeight:800,fontSize:16,flexShrink:0,letterSpacing:'.05em'}}>{t("Call 911")}</a>
            </div>
            {lang!=='en'&&(
              <div style={{background:'rgba(255,255,255,.85)',border:'1.5px solid rgba(196,154,66,.35)',borderRadius:20,padding:'20px 24px',marginBottom:16}}>
                <div style={{fontWeight:800,fontSize:15,color:'#2c4a5c',marginBottom:8}}>{t("Help in your language")}</div>
                {HELPLINES[lang].map(h=><div key={h.name} style={{fontSize:14,color:'#3a5a72',lineHeight:1.7}}><strong>{h.name}</strong>: {h.how}</div>)}
              </div>
            )}
            {/* Helplines */}
            <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(300px,1fr))',gap:16}}>
              {[
                {name:'Alliance for Eating Disorders', sub:'Eating Disorders',   phone:'1-866-662-1235',       text:null,       icon: <TrimImg src={Phone} alt="Phone" h={26}/>, color:'#7a9ab0', desc:"Eating disorder helpline for support and referrals. Mon–Fri 9am–7pm ET."},
                {name:'Crisis Text Line',     sub:'Any Crisis',         phone:null,                   text:'HOME to 741741',       icon: <TrimImg src={ChatBubble} alt="Chat Bubble" h={26}/>, color:'#6a8a9a', desc:"Free, 24/7, confidential text support for any type of crisis. Staffed by trained counselors."},
                {name:'Teen Line',            sub:'Teens for Teens',    phone:'1-800-852-8336',       text:'TEEN to 839863',       icon: <TrimImg src={Floaty} alt="Floaty" h={26}/>,  color:'#8a7a9a', desc:"Staffed by trained teen volunteers. Open evenings 6–10 PM PT. You will speak with someone your age."},
                {name:'NAMI HelpLine',        sub:'Mental Health',      phone:'1-800-950-6264',       text:'HelpLine to 62640',       icon: <TrimImg src={SeaShell} alt="Seashell" h={26}/>,  color:'#8a8a7a', desc:"Mon–Fri 10am–10pm ET. Free information, referrals, and support for mental health conditions."},
                {name:'Childhelp Hotline',    sub:'Youth Crisis',       phone:'1-800-422-4453',       text:null,                   icon: <TrimImg src={Starfish} alt="Starfish" h={26}/>,  color:'#9a8070', desc:"24/7 crisis intervention for children and teens. Also helps connect with local resources."},
                {name:'988 Suicide & Crisis', sub:'Mental Health Crisis',phone:'988',                  text:'988',                 icon: <TrimImg src={Coral} alt="Coral" h={26}/>,  color:'#6a8a78', desc:"The Suicide and Crisis Lifeline is available 24/7 for anyone in emotional distress or suicidal crisis."},
              ].map((h,i)=>(
                <Card index={i} key={i} style={{background:'rgba(255,255,255,.75)',border:`1.5px solid ${h.color}30`,borderRadius:20,padding:'22px 24px',backdropFilter:'blur(8px)'}}>
                  <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:12}}>
                    <div style={{width:44,height:44,borderRadius:12,background:`${h.color}20`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:22,flexShrink:0}}>{h.icon}</div>
                    <div><div style={{fontWeight:800,fontSize:15,color:'#2c4a5c'}}>{h.name}</div><div style={{fontSize:12,color:h.color,fontWeight:600}}>{t(h.sub)}</div></div>
                  </div>
                  <p style={{fontSize:13,color:'#6a8a98',lineHeight:1.55,marginBottom:14}}>{t(h.desc)}</p>
                  <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
                    {h.phone&&<a href={`tel:${h.phone.replace(/\D/g,'')}`} style={{display:'inline-flex',alignItems:'center',gap:6,background:`${h.color}18`,color:'#2c4a5c',padding:'8px 16px',borderRadius:50,fontSize:13,fontWeight:700,textDecoration:'none',border:`1px solid ${h.color}35`}}><TrimImg src={OldPhone} alt="Phone Icon" h={16}/> {h.phone}</a>}
                    {h.text&&<div style={{display:'inline-flex',alignItems:'center',gap:6,background:'rgba(248,243,238,.8)',color:'#2c4a5c',padding:'8px 16px',borderRadius:50,fontSize:13,fontWeight:600,border:'1px solid rgba(154,179,202,.2)'}}><TrimImg src={Text} alt="Text" h={16}/> {t("Text:")} {t(h.text)}</div>}
                  </div>
                </Card>
              ))}
            </div>
            <div style={{marginTop:24,background:'rgba(198,221,237,.12)',border:'1px solid rgba(154,179,202,.25)',borderRadius:16,padding:'18px 24px',fontSize:14,color:'#5a7a82',lineHeight:1.65,textAlign:'center'}}>
              <strong>{t('You deserve support right now. Not later, not when you are "sick enough."')}</strong> {t("Reaching out is brave. Every single helpline above is free and confidential.")}
            </div>
          </div>
        )}

        {/* ── LEARN tab ── */}
        {tab==='learn'&&(
          <div>
            <div style={{background:'rgba(255,255,255,.65)',border:'1px solid rgba(154,179,202,.2)',borderRadius:16,padding:'14px 20px',marginBottom:28,display:'flex',gap:10,alignItems:'center'}}>
              <span style={{fontSize:18}}><img src={Info} alt="Info Icon" style={{ width: '35px', height: '18px', verticalAlign: 'middle' }} /></span>
              <div style={{fontSize:14,color:'#5a7a82',lineHeight:1.55}}>{t("Information sourced from the")} <strong>Mayo Clinic</strong>, <strong>National Eating Disorders Association (NEDA)</strong>, {t("and the")} <strong>American Journal of Psychiatry</strong>. {t("This is educational, not medical advice. The medical information on this tab is in English.")}</div>
            </div>
            <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(340px,1fr))',gap:16}}>
              {ANOREXIA_INFO.map(info=>(
                <div key={info.id} style={{background:'rgba(255,255,255,.72)',border:`1.5px solid ${info.color}28`,borderRadius:20,overflow:'hidden',backdropFilter:'blur(8px)',cursor:'pointer',transition:'box-shadow .2s'}} onClick={()=>setExpanded(expanded===info.id?null:info.id)}>
                  <div style={{padding:'22px 24px'}}>
                    <div style={{display:'flex',alignItems:'flex-start',gap:14,marginBottom:12}}>
                      <div style={{width:42,height:42,borderRadius:12,background:`${info.color}18`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:22,flexShrink:0}}>{info.icon}</div>
                      <div style={{flex:1}}>
                        <div style={{fontWeight:800,fontSize:15,color:'#2c4a5c',marginBottom:4}}>{t(info.title)}</div>
                        <div style={{fontSize:11,color:info.color,fontWeight:700,letterSpacing:'.08em',textTransform:'uppercase'}}>{t("Source:")} {info.source}</div>
                      </div>
                      <div style={{color:'#9AB3CA',fontSize:18,transition:'transform .3s',transform:expanded===info.id?'rotate(90deg)':'none',flexShrink:0}}>›</div>
                    </div>
                    <p style={{fontSize:14,color:'#5a7a82',lineHeight:1.65,margin:0}}>{t(info.body)}</p>
                  </div>
                  {expanded===info.id&&(
                    <div style={{padding:'0 24px 22px',borderTop:'1px solid rgba(154,179,202,.15)',paddingTop:18}}>
                      <ul style={{margin:0,padding:0,listStyle:'none',display:'flex',flexDirection:'column',gap:8}}>
                        {info.points.map((p,i)=>(
                          <li key={i} style={{display:'flex',gap:10,alignItems:'flex-start'}}>
                            <div style={{width:6,height:6,borderRadius:'50%',background:info.color,marginTop:7,flexShrink:0}}/>
                            <span style={{fontSize:14,color:'#3a5a72',lineHeight:1.5}}>{t(p)}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── QUIZ tab ── */}
        {tab==='quiz'&&(
          <div style={{maxWidth:720,margin:'0 auto'}}>
            {/* Disclaimer */}
            <div style={{background:'rgba(196,154,66,.08)',border:'1.5px solid rgba(196,154,66,.3)',borderRadius:16,padding:'18px 24px',marginBottom:32,display:'flex',gap:12,alignItems:'flex-start'}}>
              <span style={{fontSize:22,flexShrink:0}}><img src={Thought} alt="Thought Bubble" style={{ width: '35px', height: '22px', flexShrink: 0 }} /></span>
              <div>
                <div style={{fontWeight:800,fontSize:14,color:'#8a6020',marginBottom:6}}>{t("This is a self-reflection tool, not a medical diagnosis")}</div>
                <div style={{fontSize:13,color:'#7a6a50',lineHeight:1.65}}>{t("This brief check-in is meant to help you notice patterns in your own experience. It cannot diagnose any condition. If you are concerned about your health, please reach out to a doctor, counselor, or one of the helplines on this page.")}</div>
              </div>
            </div>
            {!quizDone ? (
              <>
                <div style={{display:'flex',flexDirection:'column',gap:24,marginBottom:32}}>
                  {QUIZ_QUESTIONS.map((q,qi)=>(
                    <div key={qi} style={{background:'rgba(255,255,255,.72)',borderRadius:18,padding:'22px 24px',border:'1.5px solid rgba(154,179,202,.2)',backdropFilter:'blur(8px)'}}>
                      <div style={{fontSize:15,color:'#2c4a5c',fontWeight:600,marginBottom:16,lineHeight:1.5}}>
                        <span style={{fontSize:12,fontWeight:800,color:'#9AB3CA',marginRight:8}}>{qi+1}/{QUIZ_QUESTIONS.length}</span>
                        {t(q)}
                      </div>
                      <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
                        {QUIZ_LABELS.map((label,li)=>(
                          <button key={li} onClick={()=>setAnswers(a=>({...a,[qi]:li}))} style={{flex:'1 1 80px',padding:'8px 10px',borderRadius:12,fontSize:12,fontWeight:600,border:`1.5px solid ${answers[qi]===li?'#9AB3CA':'rgba(154,179,202,.22)'}`,background:answers[qi]===li?'rgba(154,179,202,.22)':'rgba(255,255,255,.7)',color:answers[qi]===li?'#2c4a5c':'#6a8a98',cursor:'pointer',transition:'all .2s',fontFamily:'Quicksand,sans-serif'}}>
                            {t(label)}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                {/* Progress */}
                <div style={{marginBottom:20}}>
                  <div style={{display:'flex',justifyContent:'space-between',fontSize:12,color:'#8a9aa8',marginBottom:8}}>
                    <span>{t("{n} of {total} answered",{n:Object.keys(answers).length,total:QUIZ_QUESTIONS.length})}</span>
                    <span>{allAnswered?t('Ready to see results!'):t('Answer all questions to continue')}</span>
                  </div>
                  <div style={{height:6,borderRadius:6,background:'rgba(154,179,202,.2)',overflow:'hidden'}}>
                    <div style={{height:'100%',borderRadius:6,background:'linear-gradient(90deg,#9AB3CA,#7a9ab0)',width:`${(Object.keys(answers).length/QUIZ_QUESTIONS.length)*100}%`,transition:'width .4s ease'}}/>
                  </div>
                </div>
                <button onClick={()=>{ if(allAnswered) setQuizDone(true) }} disabled={!allAnswered} style={{width:'100%',padding:'14px',borderRadius:50,fontWeight:800,fontSize:15,border:'none',background:allAnswered?'linear-gradient(135deg,#9AB3CA,#7a9ab0)':'rgba(154,179,202,.2)',color:allAnswered?'white':'#9aaab0',cursor:allAnswered?'pointer':'default',fontFamily:'Quicksand,sans-serif',transition:'all .3s',letterSpacing:'.04em'}}>
                  {t("See my results")}
                </button>
              </>
            ) : (
              <div>
                {(() => {
                  const r = quizResult()
                  return (
                    <div>
                      <div style={{background:r.bg,border:`1.5px solid ${r.border}`,borderRadius:20,padding:'28px 32px',marginBottom:24,textAlign:'center'}}>
                        <div style={{fontSize:12,fontWeight:800,color:r.color,letterSpacing:'.15em',textTransform:'uppercase',marginBottom:12}}>{t("Your result")}</div>
                        <div className="font-display" style={{fontSize:40,fontWeight:400,color:r.color,marginBottom:16}}>{t(r.level)}</div>
                        <p style={{fontSize:15,color:'#3a5a72',lineHeight:1.75,maxWidth:520,margin:'0 auto 16px'}}>{r.message}</p>
                        <div style={{fontSize:14,fontWeight:700,color:r.color}}>{r.cta}</div>
                      </div>
                      <div style={{background:'rgba(255,255,255,.65)',borderRadius:16,padding:'18px 22px',border:'1px solid rgba(154,179,202,.2)',marginBottom:20,fontSize:13,color:'#5a7a82',lineHeight:1.65}}>
                        <strong>{t("Reminder:")}</strong> {t("This check-in cannot diagnose any eating disorder or mental health condition. It is simply a way to notice patterns. Whatever your result, please speak with a healthcare professional if you have any concerns about your health.")}
                      </div>
                      <div style={{display:'flex',gap:12,flexWrap:'wrap'}}>
                        <button onClick={()=>{ setAnswers({}); setQuizDone(false) }} style={{flex:1,padding:'12px',borderRadius:50,fontWeight:700,fontSize:14,border:'1.5px solid rgba(154,179,202,.3)',background:'rgba(255,255,255,.7)',color:'#4a6a82',cursor:'pointer',fontFamily:'Quicksand,sans-serif'}}>{t("Retake quiz")}</button>
                        <button onClick={()=>setTab('helplines')} style={{flex:2,padding:'12px',borderRadius:50,fontWeight:700,fontSize:14,border:'none',background:'linear-gradient(135deg,#9AB3CA,#7a9ab0)',color:'white',cursor:'pointer',fontFamily:'Quicksand,sans-serif'}}>{t("See helplines & resources")}</button>
                      </div>
                    </div>
                  )
                })()}
              </div>
            )}
          </div>
        )}

        {/* ── RESOURCES tab ── */}
        {tab==='family'&&<FamilyGuide/>}

        {tab==='resources'&&(
          <div>
            <div style={{display:'flex',flexDirection:'column',gap:12,maxWidth:760}}>
              {RESOURCES.map((r,i)=>(
                <div key={i} className="res-card" style={{background:activeRes===i?'rgba(198,221,237,.45)':'rgba(255,255,255,.6)',borderRadius:14,padding:'16px 20px',cursor:'pointer',backdropFilter:'blur(8px)'}} onClick={()=>setActiveRes(activeRes===i?null:i)}>
                  <div style={{display:'flex',alignItems:'center',gap:12}}>
                    <div style={{fontSize:22,flexShrink:0}}>{r.icon}</div>
                    <div style={{flex:1}}><div style={{fontSize:15,fontWeight:700,color:'#2c4a5c',marginBottom:3}}>{r.name}</div><div style={{fontSize:13,color:'#6a8a98',lineHeight:1.5}}>{t(r.desc)}</div></div>
                    <div style={{color:'#9AB3CA',fontSize:18,transition:'transform .3s',transform:activeRes===i?'rotate(90deg)':'none'}}>›</div>
                  </div>
                  {activeRes===i&&(
                    <div style={{marginTop:14,paddingTop:14,borderTop:'1px solid rgba(154,179,202,.18)'}}>
                      <div style={{fontSize:14,color:'#5a7a82',fontWeight:600,marginBottom:10}}>{t(r.contact)}</div>
                      <a href={r.link} target="_blank" rel="noopener noreferrer" style={{display:'inline-block',background:'rgba(154,179,202,.18)',color:'#3a5a72',padding:'8px 20px',borderRadius:50,fontSize:13,fontWeight:600,textDecoration:'none',border:'1px solid rgba(154,179,202,.3)'}} onClick={e=>e.stopPropagation()}>{t("Visit resource →")}</a>
                    </div>
                  )}
                </div>
              ))}
            </div>
            <div style={{marginTop:18,background:'rgba(200,64,64,.06)',border:'1px solid rgba(200,64,64,.22)',borderRadius:14,padding:'16px 20px',display:'flex',gap:12,alignItems:'flex-start',maxWidth:760}}>
              <span style={{fontSize:18,flexShrink:0}}><img src={Caution} alt="Caution" style={{ width: '70px', height: '40px', flexShrink: 0 }} /></span>
              <div><div style={{fontSize:14,fontWeight:700,color:'#8a4040',marginBottom:4}}>{t("In a medical emergency")}</div><div style={{fontSize:13,color:'#6a8a98',lineHeight:1.5}}>{t("Call 911 (US) or your local emergency number immediately. Do not wait.")}</div></div>
            </div>
          </div>
        )}
      </Reveal>
      <Waves h={100} c1="#E0D8D0" c2="#C6DDED" c3="#9AB3CA"/>
    </section>
  )
}

function ShoreSection({ destination }:{destination:string|null}) {
  const { t } = useI18n()
  const dest = DESTINATIONS.find(d=>d.id===destination)
  return (
    <section id="shore" style={{position:'relative',background:'linear-gradient(180deg,#9AB3CA 0%,#C6DDED 35%,#dfeaeb 70%,#f8f3ee 100%)',padding:'100px 24px 80px',overflow:'hidden',textAlign:'center'}}>
      <OceanLife/>
      <div style={{maxWidth:680,margin:'0 auto',position:'relative',zIndex:2}}>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: 20 }}>
          <img src={Sun} alt="Sun" style={{ width: '150px', height: '80px' }} />
        </div>
        {dest&&<div style={{display:'flex',justifyContent:'center',marginBottom:16}}><SmallFlag flag={dest.flag} size={150} fit="cover"/></div>}
        <h2 className="font-display" style={{fontSize:'clamp(30px,5vw,50px)',fontWeight:400,color:'#2c4a5c',marginBottom:20,lineHeight:1.2}}>
          {dest?<><em style={{fontStyle:'italic',color:'#5a7a92'}}>{t(dest.label)}</em> {t("is waiting.")}</>:<>{t("There's a")} <em style={{fontStyle:'italic',color:'#5a7a92'}}>{t("bright and beautiful")}</em> {t("place waiting for you.")}</>}
        </h2>
        <p style={{fontSize:17,color:'#6a8a98',lineHeight:1.8,marginBottom:48}}>
          {dest?t("{tagline}. Recovery is your voyage there. Every single step counts.",{tagline:t(dest.tagline)}):t("Others have reached it. You can too.")}
        </p>
        <div style={{display:'flex',gap:16,justifyContent:'center',flexWrap:'wrap'}}>
          <a href="#letters"    style={{background:'linear-gradient(135deg,#9AB3CA,#7a9ab0)',color:'white',padding:'14px 30px',borderRadius:50,textDecoration:'none',fontWeight:700,fontSize:15}}>{t("Read survivor letters")}</a>
          <a href="#chat"       style={{background:'rgba(154,179,202,.14)',color:'#3a5a72',padding:'14px 30px',borderRadius:50,textDecoration:'none',fontWeight:700,fontSize:15,border:'1.5px solid rgba(154,179,202,.35)'}}>{t("Join your crew")}</a>
          <a href="#lighthouse" style={{background:'rgba(196,154,66,.1)',color:'#7a5020',padding:'14px 30px',borderRadius:50,textDecoration:'none',fontWeight:700,fontSize:15,border:'1.5px solid rgba(196,154,66,.3)'}}>{t("Get help now")}</a>
        </div>
      </div>
    </section>
  )
}

function Footer() {
  const { t } = useI18n()
  return (
    <footer id="footer" className="frost-footer" style={{padding:'48px 24px 32px',textAlign:'center'}}>
      <div style={{marginBottom:16,display:'flex',justifyContent:'center'}}><ArtIcon src={AnchorImage} alt="Anchor Icon" canvas={[447,244]} bbox={[130,3,316,240]} size={40} /></div>
      <div className="font-display" style={{fontSize:20,color:'#2c4a5c',marginBottom:12,fontStyle:'italic',fontWeight:300}}>Eunora</div>
      <p style={{fontSize:13,color:'#6a8a98',lineHeight:1.7,maxWidth:480,margin:'0 auto 28px'}}>{t("This website is a supportive space, not a substitute for medical care. If you are struggling, please reach out to a healthcare professional or one of the resources in the Lighthouse section.")}</p>
      <div style={{display:'flex',justifyContent:'center',gap:24,flexWrap:'wrap',marginBottom:28}}>
        {[['#hero','Home'],['#destination','Destination'],['#quests','Quests'],['#letters','Letters'],['#sailor','My Sailor'],['#chat','Crew'],['#lighthouse','Lighthouse']].map(([href,label])=>(
          <a key={href} href={href} className="nav-link">{t(label)}</a>
        ))}
      </div>
      <div style={{display:'flex',justifyContent:'center',gap:20,flexWrap:'wrap',marginBottom:14}}>
        <button onClick={()=>openInfo('about')} className="nav-link nofx" style={{background:'none',border:'none',cursor:'pointer',fontFamily:'inherit',fontSize:'inherit'}}>{t('About Eunora')}</button>
        <button onClick={()=>openInfo('privacy')} className="nav-link nofx" style={{background:'none',border:'none',cursor:'pointer',fontFamily:'inherit',fontSize:'inherit'}}>{t('Privacy')}</button>
        <button onClick={()=>openInfo('terms')} className="nav-link nofx" style={{background:'none',border:'none',cursor:'pointer',fontFamily:'inherit',fontSize:'inherit'}}>{t('Terms')}</button>
        <button onClick={()=>openInfo('rules')} className="nav-link nofx" style={{background:'none',border:'none',cursor:'pointer',fontFamily:'inherit',fontSize:'inherit'}}>{t('Crew rules')}</button>
      </div>
      <div style={{fontSize:12,color:'#8a9aaa'}}><Emo>{t("Made with care for anyone navigating the storm. ❤︎")}</Emo></div>
    </footer>
  )
}

// ── App ───────────────────────────────────────────────────────────────────────

// The admin area is at  #/admin . Everything else is the main site.
const isAdminRoute = () => window.location.hash.startsWith('#/admin')

export default function App() {
  const [admin, setAdmin] = useState(isAdminRoute)
  useEffect(()=>{
    const h = ()=>setAdmin(isAdminRoute())
    window.addEventListener('hashchange',h)
    return ()=>window.removeEventListener('hashchange',h)
  },[])
  // Count this visit (once per browser per day). Skipped on the admin page. Needs 16-visits.sql; if it is missing nothing happens.
  useEffect(()=>{
    if(admin||!supabase) return
    try{
      const day = new Date().toLocaleDateString('en-CA')
      if(localStorage.getItem('eunora-visit-day')===day) return
      let vid = localStorage.getItem('eunora-vid')
      if(!vid){ vid = (crypto.randomUUID?.() ?? String(Math.random()).slice(2)+Date.now()); localStorage.setItem('eunora-vid',vid) }
      Promise.resolve(supabase.rpc('record_visit',{p_visitor:vid})).then(({error}:{error:unknown})=>{ if(!error) localStorage.setItem('eunora-visit-day',day) }).catch(()=>{})
    }catch{ /* private mode: just skip counting */ }
  },[admin])
  return admin ? <AdminPage/> : <MainSite/>
}

function MainSite() {
  const { t } = useI18n()
  useSiteFx()
  const [activeSection, setActiveSection] = useState('hero')
  const [journeyStarted, setJourneyStarted] = useState(false)
  const [destination, setDestination] = useState<string|null>(null)
  const [voyageStart, setVoyageStart] = useState(0)   // lifetime XP when this voyage began
  const [totalXP, setTotalXP] = useState(0)
  const [myName]  = useState(()=>genSailor())
  const [myColor] = useState(()=>SAILOR_COLORS[Math.floor(Math.random()*SAILOR_COLORS.length)])
    const auth = useAuth()
  const [showAuth, setShowAuth] = useState(false)
  const [showAccount, setShowAccount] = useState(false)
  const [authReason, setAuthReason] = useState('')
  const [savedCompleted, setSavedCompleted] = useState<string[]|undefined>(undefined)
  const [doneToday, setDoneToday] = useState(0)

    // XP is lifetime (it only goes up). The ticked-off quests only count for the day they were done.
  const xpRef = useRef(0)
  xpRef.current = totalXP

  // When someone logs in, load their saved progress. When they log out, reset to a fresh voyage.
  useEffect(()=>{
    if(auth.profile){ setTotalXP(auth.profile.total_xp); setSavedCompleted(auth.profile.quests_day===todayKey() ? auth.profile.completed_quests : []); setDoneToday(auth.profile.quests_day===todayKey() ? auth.profile.completed_quests.length : 0) }
    else { setTotalXP(0); setSavedCompleted([]); setDoneToday(0); setVoyageStart(0); setDestination(null) }
  },[auth.profile])

  // A saved voyage (destination + where the boat started) comes back when someone logs in
  useEffect(()=>{
    const v = auth.voyage
    if(!v) return
    if(v.destination && DESTINATIONS.some(d=>d.id===v.destination)) setDestination(v.destination)
    setVoyageStart(v.start)
  },[auth.voyage])

  // A "visitor" is someone not logged in. They can look around everything, but anything that saves needs an account.
  // (If the website has no database connected, it stays a open demo.)
  const visitor = auth.enabled && !auth.user
  function askLogin(reason:string) { setAuthReason(reason); setShowAuth(true) }

  function chooseDestination(id:string) {
    if(id===destination) return
    setDestination(id)
    setVoyageStart(xpRef.current)      // the new voyage begins now, from the harbor
    auth.saveVoyage(id, xpRef.current)
  }

  // ── Arrival: the boat has sailed the whole route ──
  const arriveKey = destination ? `arrived-${auth.user?.id ?? 'guest'}-${destination}-${voyageStart}` : ''
  const [arriveSeen, setArriveSeen] = useState<string>('')
  const destInfo = destination ? DESTINATIONS.find(d=>d.id===destination) : undefined
  const route = destination ? routeInfo(destination) : null
  const arrived = !!(destInfo && route && !visitor && (totalXP-voyageStart)*NM_PER_XP >= route.total - 0.001)
  const arriveDismissed = (()=>{ if(!arriveKey) return true; if(arriveSeen===arriveKey) return true; try{ return localStorage.getItem(arriveKey)==='1' }catch{ return false } })()
  function closeArrival() { setArriveSeen(arriveKey); try{ localStorage.setItem(arriveKey,'1') }catch{ /* private mode */ } }
  function endJourney() {          // the voyage is over: the boat rests in the harbor, lifetime XP is kept
    closeArrival(); setDestination(null); setVoyageStart(xpRef.current); auth.saveVoyage(null, xpRef.current)
  }
  function newJourney() {
    endJourney(); setTimeout(()=>document.getElementById('destination')?.scrollIntoView({behavior:'smooth'}),150)
  }

  function saveQuests(ids:string[], gained:number) {
    setDoneToday(ids.length)
    auth.saveProgress(xpRef.current+gained, ids, todayKey())
  }

  useEffect(()=>{
    const ids=['hero','destination','quests','storm','letters','chat','sailor','notebook','feedback','lighthouse','shore']
    const obs=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting)setActiveSection(e.target.id)})},{threshold:.35})
    ids.forEach(id=>{const el=document.getElementById(id);if(el)obs.observe(el)})
    return ()=>obs.disconnect()
  },[])

  return (
    <div style={{fontFamily:'Quicksand,sans-serif'}}>
            <Nav active={activeSection} destChip={destination&&DESTINATIONS.find(d=>d.id===destination)?<><span>→</span><SmallFlag flag={DESTINATIONS.find(d=>d.id===destination)!.flag} size={28}/><span>{t(DESTINATIONS.find(d=>d.id===destination)!.label)}</span></>:null} user={auth.user} onLogin={()=>setShowAuth(true)} onAccount={()=>setShowAccount(true)} onLogout={auth.signOut}/>
            <ScrollBoat/>
            <AnnouncementBanner/>
            <InfoModals/>
            <Intro/>
      {arrived&&!arriveDismissed&&destInfo&&route&&(
        <Arrival place={t(destInfo.label)} tagline={destInfo.tagline} accent={destInfo.accent} nm={route.total} days={daysAtSteadyPace(route)}
          onNew={newJourney} onEnd={endJourney} onStay={closeArrival}/>
      )}
      {showAuth&&!auth.user&&<AuthPage enabled={auth.enabled} reason={authReason} onClose={()=>{setShowAuth(false);setAuthReason('')}} signIn={auth.signIn} signUp={auth.signUp} resetPassword={auth.resetPassword}/>}
      {auth.user&&<AgeConfirm userId={auth.user.id} signOut={auth.signOut}/>}
      {showAccount&&auth.user&&<AccountPanel sailor={auth.user.sailor} onNewCode={auth.newRecoveryCode} onLogout={()=>{setShowAccount(false);auth.signOut()}} onClose={()=>setShowAccount(false)}/>}
      {auth.recoveryCode&&auth.user&&<RecoveryCodeModal code={auth.recoveryCode} sailor={auth.user.sailor} onDone={auth.clearRecoveryCode}/>}
      {journeyStarted&&(
        <div style={{position:'fixed',right:18,top:'50%',transform:'translateY(-50%)',zIndex:40,display:'flex',flexDirection:'column',gap:9}}>
          {['hero','destination','quests','storm','letters','chat','sailor','notebook','feedback','lighthouse','shore'].map(id=>(
            <a key={id} href={`#${id}`} aria-label={id}><div className={`jdot ${activeSection===id?'active':''}`}/></a>
          ))}
        </div>
      )}
      <HeroSection onEnter={()=>{setJourneyStarted(true);document.getElementById('destination')?.scrollIntoView({behavior:'smooth'})}} destination={destination}/>
      {auth.user&&<WelcomeSection name={auth.user.sailor} userId={auth.user.id} rank={xpLevel(totalXP).rank} xp={totalXP} nextXp={xpLevel(totalXP).next} isTop={xpLevel(totalXP).rank==='Captain'} streak={auth.streak} done={doneToday} total={QUEST_CATS.reduce((n,c)=>n+c.quests.length,0)}/>}
      <DestinationSection selected={destination} onSelect={chooseDestination} progressXp={Math.max(0,totalXP-voyageStart)} loggedIn={!!auth.user} locked={visitor} onLocked={()=>askLogin(t('Create a free account to choose your destination and set sail.'))}/>
            <QuestSection totalXP={totalXP} onXP={xp=>setTotalXP(t=>t+xp)} savedCompleted={savedCompleted} onCompletedChange={saveQuests} userId={auth.user?.id} locked={visitor} onLocked={()=>askLogin(t('Create a free account to tick off tasks, earn XP and save your progress.'))}/>
      <StormSection/>
          <BottlesSection user={auth.user} onLogin={()=>setShowAuth(true)}/>
            <CrewRooms user={auth.user} onLogin={()=>setShowAuth(true)} decor={<OceanLife/>} waves={<Waves h={110} c1="#dfeaeb" c2="#C6DDED" c3="#9AB3CA"/>}/>
      <SailorSection totalXP={totalXP} look={auth.look} onSaveLook={auth.saveLook} locked={visitor} onLocked={()=>askLogin(t('Create a free account to save your avatar and cabin.'))}/>
      <Notebook decor={<NotebookDecor/>} locked={visitor} onLocked={()=>askLogin(t('Create a free account to plan your day and keep a private journal.'))} waves={<Waves h={110} c1="#9AB3CA" c2="#7a9ab0" c3="#5a7a92"/>}/>
      <CommentBox decor={<CommentDecor/>} locked={visitor} onLocked={()=>askLogin(t('Create a free account to send a comment.'))} waves={<Waves h={100} c1="#dfeaeb" c2="#C6DDED" c3="#9AB3CA"/>}/>
      <LighthouseSection/>
      <ShoreSection destination={destination}/>
      <Footer/>
    </div>
  )
}
