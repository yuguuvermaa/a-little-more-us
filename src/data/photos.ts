import meta from './photo-meta.json'

/*
  Our photos. Files come from scripts/prepare-photos.sh (originals live one folder up).
  `date` is taken from the original file names. `caption` is optional on purpose:
  most photos don't need one.
*/

type Meta = { w: number; h: number; lqip: string }
const M = meta as Record<string, Meta>
const base = import.meta.env.BASE_URL

export interface Photo {
  id: string
  src: string // ~900px on the long edge
  srcLg: string // up to 1800px on the long edge
  srcSet: string
  w: number
  h: number
  lqip: string
  alt: string
  date?: string
  caption?: string
  clip?: string // short silent live-photo loop
}

function photo(id: string, alt: string, extra: Partial<Photo> = {}): Photo {
  const m = M[id]
  if (!m) throw new Error(`missing photo meta for ${id}; run npm run photos`)
  const smScale = Math.min(1, 900 / Math.max(m.w, m.h))
  const smW = Math.round(m.w * smScale)
  const src = `${base}photos/${id}-sm.webp`
  const srcLg = `${base}photos/${id}-lg.webp`
  return {
    id,
    src,
    srcLg,
    srcSet: `${src} ${smW}w, ${srcLg} ${m.w}w`,
    w: m.w,
    h: m.h,
    lqip: m.lqip,
    alt,
    ...extra,
  }
}

function clip(id: string, alt: string, extra: Partial<Photo> = {}): Photo {
  const poster = `${base}clips/${id}.webp`
  return {
    id,
    src: poster,
    srcLg: poster,
    srcSet: `${poster} 450w`,
    w: 450,
    h: 800,
    lqip: '',
    alt,
    clip: `${base}clips/${id}.mp4`,
    ...extra,
  }
}

export const P = {
  firstPhoto: photo('first-photo', 'Ananya and Yuri standing together outside, she in a black suit with a yellow dupatta, he in a white kurta', { date: 'october 2024' }),
  bday2025: photo('bday-2025', 'Yuri and Ananya smiling in a bright corridor, she in pink', { date: '15 march 2025' }),
  jun4: clip('jun4-car', 'Ananya resting her cheek on her hand in the car', { date: '4 june 2025' }),
  jun26: clip('jun26-selfie', 'a selfie of the two of us, a flower in her hair', { date: '26 june 2025' }),
  sep8Selfie: photo('sep8-selfie', 'a sunny selfie of the two of us, both in blue', { date: '8 september 2025' }),
  sep8Kiss: photo('sep8-kiss', 'Yuri kissing Ananya on the cheek while she smiles at the camera', { date: '8 september 2025' }),
  sep22Kids: photo('sep22-kids', 'a polaroid of two little kids holding hands in a park', { date: '22 september 2025' }),
  oct5Flower: photo('oct5-flower', 'a close selfie of the two of us, a pink flower tucked in her hair', { date: '5 october 2025' }),
  nov24: photo('nov24-selfie', 'a close selfie of the two of us under the trees', { date: '24 november 2025' }),
  jan2Lift: photo('jan2-lift', 'a mirror selfie in a lift, Ananya smiling down, Yuri behind her', { date: '2 january 2026' }),
  feb22Laugh: photo('feb22-laugh', 'Ananya laughing and hiding her face, Yuri grinning next to her', { date: '22 february 2026' }),
  mar15Cafe: photo('mar15-cafe', 'the two of us at a cafe terrace, she in a red dress', { date: '15 march 2026' }),
  mar15Her: photo('mar15-her', 'Ananya smiling at a cafe table with a pink drink', { date: '15 march 2026' }),
  apr11Night: photo('apr11-night', 'Ananya at night under a big tree with warm lights', { date: '11 april 2026' }),
  may31Flowers: photo('may31-flowers', 'the two of us in front of a wall of pink bougainvillea', { date: '31 may 2026' }),
  jun19Her: photo('jun19-her', 'Ananya smiling against a dark wall', { date: '19 june 2026' }),
  jul22Selfie: photo('jul22-selfie', 'Ananya in a striped shirt, smiling into the camera', { date: '22 july 2026' }),
  aug20Green: photo('aug20-green', 'Ananya standing in front of a green wall', { date: '20 august 2026' }),
  sep6Cafe: photo('sep6-cafe', 'the two of us at a cafe, he in yellow', { date: '6 september 2026' }),
  sep15Ganpati: photo('sep15-ganpati', 'Ananya smiling with a Ganpati idol', { date: '15 september 2026' }),
  oct15Green: photo('oct15-green', 'Ananya in front of a leafy wall, laughing', { date: '15 october 2026' }),
  nov8Saree: photo('nov8-saree', 'Ananya in a golden saree with a rose in her hair', { date: '8 november 2026' }),
  nov8Saree2: photo('nov8-saree2', 'Ananya in her saree by the fairy lights', { date: '8 november 2026' }),
  carHands: photo('car-hands', 'our hands together in the car'),
}

/* the wheel in "our little world", oldest first. Only a few have captions so it can breathe. */
export const gallery: Photo[] = [
  { ...P.firstPhoto, caption: 'hehehe, yaad haiii?' },
  P.bday2025,
  P.jun4,
  { ...P.jun26, caption: 'ye waliii photooo 🥹' },
  P.sep8Selfie,
  { ...P.sep22Kids, caption: 'aap aur mai, bas.' },
  { ...P.oct5Flower, caption: 'meri favourite personnn.' },
  P.nov24,
  P.jan2Lift,
  P.feb22Laugh,
  P.mar15Cafe,
  { ...P.may31Flowers, caption: 'bas aise hi aur moments chahiye.' },
  P.jul22Selfie,
  P.sep6Cafe,
  P.sep15Ganpati,
  P.nov8Saree,
]

/* the fan on the first screen; the middle one sits on top */
export const introFan: Photo[] = [P.apr11Night, P.aug20Green, P.may31Flowers, P.oct5Flower, P.sep8Kiss, P.nov8Saree2, P.mar15Her]

/* the little pile next to "din bhar ki random pictures" */
export const randomPictures: Photo[] = [P.jun19Her, P.oct15Green, P.mar15Her]
