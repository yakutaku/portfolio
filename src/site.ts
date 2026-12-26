// Everything personal lives here, so copy and links change in one place.

export const site = {
  name: 'Jonathan Day',
  title: 'Product designer',
  url: 'https://jonathanday.vercel.app',
  /** Shown in search results and link previews. */
  description: 'I design and build software that feels like an instrument',
  email: 'heyjonathanday@gmail.com',
  links: {
    linkedin: 'https://www.linkedin.com/in/-jonathanday/',
    /** Empty hides the Spotify link. */
    spotify: '',
    gumroad: 'https://sunshoweraudio.gumroad.com/l/bigcity',
    github: 'https://github.com/yakutaku',
  },
  home: {
    headline: 'I design and build software that feels like an instrument',
    /** Optional line beside the headline; leave empty to hide it. */
    intro: 'Product designer for complex tools, from discovery to code and everything in between.',
  },
  bigcityDemo: {
    body: 'Why read more about BigCity when you can just play with it instead – try it out below!',
    howTo: 'Press Play, drag the knob, then flip the switch to compare.',
    /**
     * One loop per City size step, all the same length and start point.
     * Each file is padded with `padSeconds` of wrapped audio on both ends, so the loop point never clicks.
     * Leave `files` empty to show the visual-only demo.
     */
    audio: {
      files: [
        '/audio/bigcity-000.mp3',
        '/audio/bigcity-025.mp3',
        '/audio/bigcity-050.mp3',
        '/audio/bigcity-075.mp3',
        '/audio/bigcity-100.mp3',
      ] as string[],
      loopSeconds: 19.2,
      padSeconds: 0.25,
    },
  },
  about: {
    paragraphs: [
      'Hi, I’m Jonathan. I’m a product designer who spent the last 10 years learning how to make things that feel great to use.',
      'Outside of work, I make electronic music and DJ around SoCal and NYC.',
    ],
  },
} as const;

export const nav = [
  { href: '/', label: 'Work' },
  { href: '/about', label: 'About' },
  { href: '/resume.pdf', label: 'Resume' },
] as const;
