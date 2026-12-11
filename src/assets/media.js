/**
 * HUMN — Centralized Media Registry (WebP)
 * ---------------------------------------------------------------------------
 * To swap any placeholder or studio image with new photography, simply replace
 * the corresponding .webp file inside /src/assets/images/ keeping the same
 * filename, or update the import path below.
 */

import humnLogoDark from './images/humn-logo-dark.png';
import humnLogoLight from './images/humn-logo-light.png';
import heroModels from './images/hero-models.webp';
import heroModelsMobile from './images/hero-models-mobile.webp';
import aboutStory from './images/about-story.webp';
import founderKiranjot from './images/founder-kiranjot.webp';

import collectionKindness from './images/collection-kindness-mobile.webp';
import collectionEquality from './images/collection-equality-mobile.webp';
import collectionHumanity from './images/collection-humanity-mobile.webp';
import collectionAwareness from './images/collection-awareness-mobile.webp';

import ugc1 from './images/ugc-1.webp';
import ugc2 from './images/ugc-2.webp';
import ugc3 from './images/ugc-3.webp';
import ugc4 from './images/ugc-4.webp';
import ugc5 from './images/ugc-5.webp';
import ugc6 from './images/ugc-6.webp';

import tee01 from './images/tee-01.webp';
import tee01Alt from './images/tee-01-alt.webp';
import tee02 from './images/tee-02.webp';
import tee02Alt from './images/tee-02-alt.webp';
import tee03 from './images/tee-03.webp';
import tee03Alt from './images/tee-03-alt.webp';
import tee04 from './images/tee-04.webp';
import tee04Alt from './images/tee-04-alt.webp';
import tee05 from './images/tee-05.webp';
import tee05Alt from './images/tee-05-alt.webp';
import tee06 from './images/tee-06.webp';
import tee06Alt from './images/tee-06-alt.webp';
import tee07 from './images/tee-07.webp';
import tee07Alt from './images/tee-07-alt.webp';
import tee08 from './images/tee-08.webp';
import tee08Alt from './images/tee-08-alt.webp';
import tee09 from './images/tee-09.webp';
import tee09Alt from './images/tee-09-alt.webp';
import tee10 from './images/tee-10.webp';
import tee10Alt from './images/tee-10-alt.webp';
import tee11 from './images/tee-11.webp';
import tee11Alt from './images/tee-11-alt.webp';
import tee12 from './images/tee-12.webp';
import tee12Alt from './images/tee-12-alt.webp';

export const MEDIA = {
  logo: {
    dark: humnLogoDark,
    light: humnLogoLight,
    width: 1000,
    height: 305,
    alt: 'HUMN — Wear what you believe in.',
  },
  hero: {
    src: heroModels,
    mobileSrc: heroModelsMobile,
    width: 1152,
    height: 864,
    mobileWidth: 756,
    mobileHeight: 1344,
    alt: 'Three models standing together against a warm textured plaster wall wearing HUMN graphic tees — Kind, Insaan ban ja., and HUMN',
  },
  aboutStory: {
    src: aboutStory,
    width: 1200,
    height: 900,
    alt: 'Sunlit HUMN apparel studio with garment rack, fabric rolls, sewing machine, and pinboard reading HUMN — Made for Humanity',
  },
  founder: {
    src: founderKiranjot,
    width: 960,
    height: 1200,
    alt: 'Portrait of Kiranjot Kaur, Founder of HUMN',
  },
  /**
   * Real uploaded Behind the Scenes photos (making, printing, quality check, packing).
   * Keep empty until real photos are added — AboutPage hides the section when empty.
   * Item shape: { src, alt, stage: 'Making' | 'Printing' | 'Quality Check' | 'Packing', caption, width, height }
   */
  behindTheScenes: [],
  collections: {
    Kindness: {
      src: collectionKindness,
      width: 750,
      height: 1000,
      alt: 'HUMN cream oversized graphic T-shirt with Kind front print and not weak. back print representing the Kindness collection',
    },
    Equality: {
      src: collectionEquality,
      width: 750,
      height: 1000,
      alt: 'HUMN deep navy graphic T-shirt with stacked HUMN front print and Humanity Over Religion heart back print representing the Equality collection',
    },
    Humanity: {
      src: collectionHumanity,
      width: 750,
      height: 1000,
      alt: 'HUMN washed espresso brown graphic T-shirt front and back with Protect All line art representing the Humanity collection',
    },
    Awareness: {
      src: collectionAwareness,
      width: 750,
      height: 1000,
      alt: 'HUMN washed charcoal graphic T-shirt with Nice. mask front print and Sometimes it is just a mask back print representing the Awareness collection',
    },
  },
  ugc: [
    { src: ugc1, width: 800, height: 800, handle: '@ananya.m', city: 'Mumbai', caption: 'Kindness Wins Tee in Washed Ink' },
    { src: ugc2, width: 800, height: 800, handle: '@rohan.k', city: 'Bengaluru', caption: 'Equal Ground Tee in Warm Ecru' },
    { src: ugc3, width: 800, height: 800, handle: '@mehak.s', city: 'Chandigarh', caption: 'Shared Humanity Tee in Soft Sand' },
    { src: ugc4, width: 800, height: 800, handle: '@kabir.d', city: 'New Delhi', caption: 'Speak Up Tee in Stone Grey' },
    { src: ugc5, width: 800, height: 800, handle: '@tanya.r', city: 'Pune', caption: 'One World Tee in Vintage Charcoal' },
    { src: ugc6, width: 800, height: 800, handle: '@dev.p', city: 'Jaipur', caption: 'Radical Kindness Tee in Oat Cream' },
  ],
  tees: {
    1: { primary: tee01, alt: tee01Alt },
    2: { primary: tee02, alt: tee02Alt },
    3: { primary: tee03, alt: tee03Alt },
    4: { primary: tee04, alt: tee04Alt },
    5: { primary: tee05, alt: tee05Alt },
    6: { primary: tee06, alt: tee06Alt },
    7: { primary: tee07, alt: tee07Alt },
    8: { primary: tee08, alt: tee08Alt },
    9: { primary: tee09, alt: tee09Alt },
    10: { primary: tee10, alt: tee10Alt },
    11: { primary: tee11, alt: tee11Alt },
    12: { primary: tee12, alt: tee12Alt },
  },
};
