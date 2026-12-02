import { P, type Photo } from './photos'

/* the stops on the clock dial, in page order */
export interface SectionStop {
  id: string
  n: string
  label: string
  cover: Photo
}

export const sections: SectionStop[] = [
  { id: 'hello', n: '01', label: 'hello, ananas', cover: P.oct5Flower },
  { id: 'sorry', n: '02', label: 'a little sorry', cover: P.nov24 },
  { id: 'world', n: '03', label: 'our little world', cover: P.may31Flowers },
  { id: 'things', n: '04', label: 'the little things', cover: P.jul22Selfie },
  { id: 'maan-jaa', n: '05', label: 'maan jaa laadle', cover: P.feb22Laugh },
  { id: 'better', n: '06', label: 'thoda aur better', cover: P.jan2Lift },
  { id: 'dream', n: '07', label: 'ek chhotu sa dream', cover: P.carHands },
  { id: 'one-day', n: '08', label: 'one day at a time', cover: P.sep8Kiss },
]
