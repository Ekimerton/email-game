export interface PatchNoteSection {
  heading: string
  body?: string
  bullets?: string[]
}

export interface PatchNote {
  id: string
  title: string
  date: string
  tag?: string
  tagColor?: string
  summary?: string
  paragraphs?: string[]
  sections?: PatchNoteSection[]
}

export const GAME_IDEAS_FORM_URL = 'https://forms.gle/YoPVkYgR7cHwFUAP9'

export const UPDATES: PatchNote[] = [
  {
    id: 'december-17-2026',
    title: 'New game starting Tuesday, Dec 22: Percentimate!',
    date: 'December 17, 2026',
    paragraphs: [
      'Hey everyone! I’ve been working on a new game to replace the current word-guessing prototype, and I wanted to give you a heads up before I switch it over. Starting <strong>Tuesday, December 22 at 9:00 AM PST</strong>, Inboxed is switching to a new game called <strong>Percentimate</strong>. I’m keeping <strong>inboxed.fun</strong> as the main domain, and might add more games down the road too.',
      'The idea is pretty simple: each weekday you get a question like “What percent of US adults sleep with a plushie in their bed?” and you guess a percentage from 0 to 100. The closer your guess is to the real number, the higher your score out of 100, and it still has the Global and domain leaderboards at the bottom.',
      'Right after you submit your guess, you’ll answer a quick yes/no survey question before seeing your results, and those answers get used to create future puzzles. There will also be questions pulled from outside surveys and studies (with links to the sources).',
      'Your weekday schedule and account settings will stay the same, so you’ll automatically get the first Percentimate puzzle in your inbox Tuesday morning. If you have any thoughts or ideas for survey questions you’d want to see, feel free to drop a note in the <a href="https://forms.gle/o3rAMb56i7cL1T1n8" target="_blank" rel="noopener noreferrer">feedback form</a>.<br><br>Thanks again for playing,<br><br>Ekim'
    ]
  },
  {
    id: 'november-24-2026',
    title: 'Now weekdays only (Mon–Fri) + streak updates!',
    date: 'November 24, 2026',
    paragraphs: [
      'Hey everyone! Inboxed is now on a <strong>weekdays-only schedule (Monday–Friday)</strong>. Most people play during the work or school week anyway, so taking weekends off should keep your weekend inbox a little lighter without breaking your routine.',
      'I’ve also softened how streaks and inactivity work. You now get a free grace day each week (1 every 5 puzzles), so missing a single day won’t wipe out your streak, and streaks starting at 🔥 2 now show up for everyone on the leaderboard. And instead of auto-unsubscribing after 7 missed puzzles, I’ll send a check-in after 14 missed puzzles before auto-unsubscribing at 21.',
      'I’ve refreshed the look of the email and website a bit too, and added a few new options under <strong>Account & Preferences</strong> at the bottom of the email — you can now pause puzzles for 2 weeks if you’re taking a break, or hide your email to show up as “Anonymous Player” on the leaderboard. I also tucked custom leaderboards away for now while I focus on the core Global and domain leaderboards.',
      'If you run into any issues or have thoughts on the new look, feel free to drop a note in the <a href="https://forms.gle/o3rAMb56i7cL1T1n8" target="_blank" rel="noopener noreferrer">feedback form</a>.<br><br>Thanks again for playing,<br><br>Ekim'
    ]
  },
  {
    id: 'october-29-2026',
    title: 'Have an idea for a new game? Tell me what to build next!',
    date: 'October 29, 2026',
    paragraphs: [
      'Hey everyone! Thank you so much for playing Inboxed every morning and testing out what interactive emails can do. Building this prototype around guessing a word from its definitions was a great way to prove out the tech, and now I’m starting to think about what the actual game should be.',
      'Instead of sticking purely with the current guess-the-word-from-definitions format, I want to explore fresh daily game concepts that feel genuinely fun and native to your inbox, whether that’s a different twist on wordplay, trivia, logic puzzles, or something completely new.',
      `If you have an idea for a daily game you’d love to play in your email (or mechanics from other games you think would work great here), I’d love to hear it! Drop your ideas in the <a href="${GAME_IDEAS_FORM_URL}" target="_blank" rel="noopener noreferrer">game ideas form</a>. There will be credit given for the idea, as well as maybe a prize :^)`,
      'As always, thank you for playing and helping shape where Inboxed goes next!<br><br>Ekim'
    ]
  },
  {
    id: 'october-12-2026',
    title: 'Custom leaderboards are here! Create, join, and play with friends',
    date: 'October 12, 2026',
    paragraphs: [
      'Hey everyone! When I first built leaderboards for Inboxed, grouping people by email domain felt like a fun way to spark some friendly office competition. The catch is that if you use a personal email, or just want to play against friends who don’t work at your company, you didn’t really have a way to group up.',
      'To fix that, custom leaderboards are now live! From your account preferences, you can switch between the Global leaderboard, your company domain leaderboard, or a Custom leaderboard for your own group.',
      'You can create or join a leaderboard anytime through the <strong>Manage Account & Preferences</strong> link at the bottom of today’s email.',
      'If you run into any issues or have ideas for what to build next, feel free to drop them in the <a href="https://forms.gle/o3rAMb56i7cL1T1n8" target="_blank" rel="noopener noreferrer">feedback form</a>. You can also email me directly if you find my email on the leaderboard! :-)<br><br>Hope you have fun with it,<br><br>Ekim'
    ]
  },
  {
    id: 'october-6-2026',
    title: 'New styles & customizable colors in user preferences!',
    date: 'October 6, 2026',
    paragraphs: [
      'Hello again! Over the past week, I’ve spent some time reworking the styles to make the UI feel cleaner and sharper in your inbox. Getting interactive emails to render consistently is always a puzzle in itself, but I’ve been dialing in the colors and overall look so the email is easier on the eyes.',
      'I’ve also been actively working on a mascot for Inboxed, similar to the parrot in Hexcodle! I want to give the game a little more personality and charm, but I haven’t landed anywhere with it yet.',
      'In the meantime, I’ve added a fun customization: you can now pick your own color combinations in your user preferences! You can check our the palettes and change yours anytime using the preferences link at the bottom of today’s email.',
      'If you run into any quirks or have thoughts on the new colors, feel free to drop them in the <a href="https://forms.gle/o3rAMb56i7cL1T1n8" target="_blank" rel="noopener noreferrer">feedback form</a>.<br><br>Thanks again for following along,<br><br>Ekim'
    ]
  },
  {
    id: 'first-update',
    title: 'First update & where Inboxed is headed',
    date: 'September 2026',
    paragraphs: [
      'Hello! Thank you for playing Inboxed. Expanding on the brief note from the Hexcodle update modal, I wanted to share a bit more about why I built this game and where it’s headed.',
      'I discovered interactive email capabilities about six months ago, and the gears immediately started turning. Usually, I come up with an idea and work backwards to find the tech. Here, the tech itself felt so powerful that I worked forward from it until I had a working prototype, <a href="https://www.youtube.com/watch?v=EZll3dJ2AjY" target="_blank" rel="noopener noreferrer">much to the chagrin of Steve Jobs</a>.',
      'Inboxed is currently in beta, meaning both the visuals and gameplay are still very fluid. If you run into any bugs or friction, please let me know through the <a href="https://forms.gle/o3rAMb56i7cL1T1n8" target="_blank" rel="noopener noreferrer">feedback form</a>. I’ll be rolling out updates over the coming weeks, sharing notes here, and keeping the in-email banner updated. I’ve also asked Hannah to help with a more thematic visual overhaul (because, as you can tell, I\'m an engineer first and a designer second!).',
      'Thanks again for following along,<br><br>Ekim'
    ]
  }
]

export const LATEST_UPDATE = UPDATES[0]
