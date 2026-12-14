import type { CuratedQuestion, SurveyPromptDefinition } from '../core'

/**
 * 35 curated, research-backed percentage estimation questions.
 * Index 0 matches the Percentimate Stitch showcase (Puzzle #1 and #71).
 */
export const CURATED_QUESTIONS: CuratedQuestion[] = [
  {
    id: 'sleep-plushie',
    question: 'What percent of US adults sleep with a plushie in their bed?',
    actualPercent: 41,
    sourceLabel: 'Data collected from 2024 Sleep Foundation Survey',
  },
  {
    id: 'coffee-daily',
    question: 'What percent of US adults drink coffee every single day?',
    actualPercent: 66,
    sourceLabel: 'Data collected from 2024 National Coffee Association Report',
  },
  {
    id: 'never-checked-credit',
    question: 'What percent of US adults admit they ignore unread text messages for over a day?',
    actualPercent: 54,
    sourceLabel: 'Data collected from 2024 YouGov Communication Poll',
  },
  {
    id: 'parallel-park-avoid',
    question: 'What percent of US drivers intentionally avoid parallel parking when possible?',
    actualPercent: 46,
    sourceLabel: 'Data collected from 2023 AAA Mobility Survey',
  },
  {
    id: 'pet-bed-sleep',
    question: 'What percent of US pet owners let their dog or cat sleep in their bed?',
    actualPercent: 62,
    sourceLabel: 'Data collected from 2024 APPA Pet Owners Survey',
  },
  {
    id: 'left-handed',
    question: 'What percent of the global population is naturally left-handed?',
    actualPercent: 10,
    sourceLabel: 'Data collected from Psychological Bulletin Meta-Analysis',
  },
  {
    id: 'phone-in-bathroom',
    question: 'What percent of US adults admit to using their phone while on the toilet?',
    actualPercent: 75,
    sourceLabel: 'Data collected from 2023 YouGov Mobile Habits Survey',
  },
  {
    id: 'wash-new-clothes',
    question: 'What percent of Americans wash brand-new clothes before wearing them for the first time?',
    actualPercent: 58,
    sourceLabel: 'Data collected from 2023 Morning Consult Consumer Poll',
  },
  {
    id: 'passport-holders',
    question: 'What percent of US citizens currently hold a valid US passport?',
    actualPercent: 48,
    sourceLabel: 'Data collected from 2024 US Department of State Data',
  },
  {
    id: 'shower-singing',
    question: 'What percent of US adults say they regularly sing in the shower?',
    actualPercent: 52,
    sourceLabel: 'Data collected from 2023 Statista Everyday Habits Poll',
  },
  {
    id: 'return-shopping-cart',
    question: 'What percent of US shoppers say they always return their shopping cart to the corral?',
    actualPercent: 69,
    sourceLabel: 'Data collected from 2024 YouGov Everyday Etiquette Poll',
  },
  {
    id: 'read-one-book',
    question: 'What percent of US adults read at least one book in the past year?',
    actualPercent: 75,
    sourceLabel: 'Data collected from Pew Research Center Reading Survey',
  },
  {
    id: 'pineapple-pizza',
    question: 'What percent of Americans say they like pineapple as a pizza topping?',
    actualPercent: 44,
    sourceLabel: 'Data collected from 2024 YouGov Food Preferences Poll',
  },
  {
    id: 'sleep-socks',
    question: 'What percent of US adults sleep wearing socks at least occasionally?',
    actualPercent: 31,
    sourceLabel: 'Data collected from 2024 Sleep Foundation Survey',
  },
  {
    id: 'make-bed-daily',
    question: 'What percent of Americans make their bed every morning?',
    actualPercent: 59,
    sourceLabel: 'Data collected from 2023 BestMattress Sleep Habits Poll',
  },
  {
    id: 'floss-daily',
    question: 'What percent of US adults actually floss their teeth every day?',
    actualPercent: 32,
    sourceLabel: 'Data collected from 2023 CDC & ADA Oral Health Survey',
  },
  {
    id: 'know-neighbors',
    question: 'What percent of US adults say they know most of their immediate neighbors by name?',
    actualPercent: 26,
    sourceLabel: 'Data collected from Pew Research Community Survey',
  },
  {
    id: 'subtitles-always',
    question: 'What percent of US viewers keep subtitles turned on most or all of the time?',
    actualPercent: 40,
    sourceLabel: 'Data collected from 2024 YouGov Streaming Habits Poll',
  },
  {
    id: 'manual-transmission',
    question: 'What percent of US licensed drivers know how to drive a stick-shift manual car?',
    actualPercent: 18,
    sourceLabel: 'Data collected from 2023 US News Automotive Survey',
  },
  {
    id: 'talk-to-self',
    question: 'What percent of adults admit they regularly talk out loud to themselves?',
    actualPercent: 64,
    sourceLabel: 'Data collected from 2023 YouGov Behavioral Habits Poll',
  },
  {
    id: 'work-from-home-prefer',
    question: 'What percent of remote-capable US workers prefer working fully or mostly from home?',
    actualPercent: 61,
    sourceLabel: 'Data collected from 2024 Gallup Workplace Survey',
  },
  {
    id: 'spicy-food-fans',
    question: 'What percent of US adults enjoy eating spicy food regularly?',
    actualPercent: 56,
    sourceLabel: 'Data collected from 2023 YouGov Culinary Taste Poll',
  },
  {
    id: 'reheat-leftovers-cold',
    question: 'What percent of Americans prefer eating leftover pizza cold straight from the fridge?',
    actualPercent: 28,
    sourceLabel: 'Data collected from 2024 YouGov Food Habits Survey',
  },
  {
    id: 'keep-browser-tabs',
    question: 'What percent of desktop users regularly keep more than 10 browser tabs open at once?',
    actualPercent: 47,
    sourceLabel: 'Data collected from 2024 Mozilla Digital Habits Study',
  },
  {
    id: 'check-phone-morning',
    question: 'What percent of smartphone owners check their phone within 15 minutes of waking up?',
    actualPercent: 80,
    sourceLabel: 'Data collected from 2024 Deloitte Digital Consumer Trends',
  },
  {
    id: 'cilantro-soap',
    question: 'What percent of US adults say cilantro tastes unpleasant or soapy to them?',
    actualPercent: 17,
    sourceLabel: 'Data collected from 2023 23andMe & YouGov Taste Survey',
  },
  {
    id: 'remember-dreams',
    question: 'What percent of adults say they remember their dreams at least a few times a week?',
    actualPercent: 49,
    sourceLabel: 'Data collected from 2024 Sleep Foundation Survey',
  },
  {
    id: 'tip-twenty-percent',
    question: 'What percent of US diners say they typically tip 20% or more at sit-down restaurants?',
    actualPercent: 57,
    sourceLabel: 'Data collected from 2023 Pew Research Tipping Survey',
  },
  {
    id: 'play-video-games',
    question: 'What percent of US adults play video games at least once a week?',
    actualPercent: 61,
    sourceLabel: 'Data collected from 2024 Entertainment Software Association',
  },
  {
    id: 'hate-morning-alarms',
    question: 'What percent of US adults describe themselves as night owls rather than morning people?',
    actualPercent: 43,
    sourceLabel: 'Data collected from 2024 Sleep Foundation Chronotype Poll',
  },
  {
    id: 'impulse-online-buy',
    question: 'What percent of US shoppers admit to making an impulse online purchase in bed at night?',
    actualPercent: 53,
    sourceLabel: 'Data collected from 2024 Morning Consult Retail Poll',
  },
  {
    id: 'ice-cream-year-round',
    question: 'What percent of Americans say they eat ice cream even during the winter months?',
    actualPercent: 72,
    sourceLabel: 'Data collected from 2023 International Dairy Foods Survey',
  },
  {
    id: 'own-air-fryer',
    question: 'What percent of US households currently own an air fryer?',
    actualPercent: 60,
    sourceLabel: 'Data collected from 2024 Circana Kitchen Appliance Report',
  },
  {
    id: 'prefer-window-seat',
    question: 'What percent of airline passengers prefer the window seat over the aisle or middle?',
    actualPercent: 55,
    sourceLabel: 'Data collected from 2023 YouGov Travel Preferences Poll',
  },
  {
    id: 'leave-voicemail',
    question: 'What percent of US adults say they rarely or never listen to their voicemails?',
    actualPercent: 38,
    sourceLabel: 'Data collected from 2024 YouGov Phone Etiquette Survey',
  },
]

/**
 * 30 Yes/No crowdsourced survey prompts collected during Step 2.
 * Once a prompt reaches >= 100 unique player submissions, it graduates into the future daily queue.
 * Index 0 matches the Percentimate Stitch Step 2 showcase.
 */
export const SURVEY_PROMPTS: SurveyPromptDefinition[] = [
  {
    surveyId: 'snooze-alarm',
    surveyQuestion: 'Do you hit snooze on your morning alarm at least once?',
    estimationQuestion: 'What percent of players hit snooze on their morning alarm at least once?',
  },
  {
    surveyId: 'unread-inbox-100',
    surveyQuestion: 'Do you currently have over 100 unread emails in your personal inbox?',
    estimationQuestion: 'What percent of players currently have over 100 unread emails in their personal inbox?',
  },
  {
    surveyId: 'double-speed-podcasts',
    surveyQuestion: 'Do you listen to podcasts or voice notes at 1.5x speed or faster?',
    estimationQuestion: 'What percent of players listen to podcasts or voice notes at 1.5x speed or faster?',
  },
  {
    surveyId: 'shower-evening',
    surveyQuestion: 'Do you usually take your daily shower at night rather than in the morning?',
    estimationQuestion: 'What percent of players usually take their daily shower at night rather than in the morning?',
  },
  {
    surveyId: 'dark-mode-default',
    surveyQuestion: 'Do you keep dark mode enabled on most of your apps and devices?',
    estimationQuestion: 'What percent of players keep dark mode enabled on most of their apps and devices?',
  },
  {
    surveyId: 'toilet-paper-over',
    surveyQuestion: 'Do you hang the toilet paper roll with the flap going over the top?',
    estimationQuestion: 'What percent of players hang the toilet paper roll with the flap going over the top?',
  },
  {
    surveyId: 'sleep-fan-on',
    surveyQuestion: 'Do you need a fan or white noise running to fall asleep comfortably?',
    estimationQuestion: 'What percent of players need a fan or white noise running to fall asleep comfortably?',
  },
  {
    surveyId: 'ice-in-water',
    surveyQuestion: 'Do you prefer ice in your drinking water even when it is cold outside?',
    estimationQuestion: 'What percent of players prefer ice in their drinking water even when it is cold outside?',
  },
  {
    surveyId: 'keep-boxes',
    surveyQuestion: 'Do you save empty electronics boxes in a closet "just in case"?',
    estimationQuestion: 'What percent of players save empty electronics boxes in a closet "just in case"?',
  },
  {
    surveyId: 'reply-mentally',
    surveyQuestion: 'Have you ever read a text, replied to it in your head, and forgotten to send it?',
    estimationQuestion: 'What percent of players have read a text, replied in their head, and forgotten to send it?',
  },
  {
    surveyId: 'bite-ice-cream',
    surveyQuestion: 'Do you ever bite straight into ice cream or popsicles with your front teeth?',
    estimationQuestion: 'What percent of players ever bite straight into ice cream or popsicles with their front teeth?',
  },
  {
    surveyId: 'set-multiple-alarms',
    surveyQuestion: 'Do you set three or more separate alarms to wake up on weekday mornings?',
    estimationQuestion: 'What percent of players set three or more separate alarms to wake up on weekday mornings?',
  },
  {
    surveyId: 'clap-movie-plane',
    surveyQuestion: 'Have you ever clapped when an airplane landed safely?',
    estimationQuestion: 'What percent of players have clapped when an airplane landed safely?',
  },
  {
    surveyId: 'eat-pizza-crust',
    surveyQuestion: 'Do you eat the outer crust of your pizza instead of leaving it on the plate?',
    estimationQuestion: 'What percent of players eat the outer crust of their pizza instead of leaving it?',
  },
  {
    surveyId: 'skip-intros',
    surveyQuestion: 'Do you always click "Skip Intro" when binge-watching a TV series?',
    estimationQuestion: 'What percent of players always click "Skip Intro" when binge-watching a TV series?',
  },
  {
    surveyId: 'read-terms-ever',
    surveyQuestion: 'Have you ever actually read a full Terms of Service agreement before clicking Accept?',
    estimationQuestion: 'What percent of players have ever read a full Terms of Service agreement before clicking Accept?',
  },
  {
    surveyId: 'google-own-name',
    surveyQuestion: 'Have you searched your own name on Google in the past year?',
    estimationQuestion: 'What percent of players have searched their own name on Google in the past year?',
  },
  {
    surveyId: 'check-fridge-twice',
    surveyQuestion: 'Do you open the fridge, find nothing, and open it again five minutes later expecting new food?',
    estimationQuestion: 'What percent of players open the fridge a second time minutes later expecting something new?',
  },
  {
    surveyId: 'wave-back-stranger',
    surveyQuestion: 'Have you ever waved back at someone who was actually waving at the person behind you?',
    estimationQuestion: 'What percent of players have waved back at someone who was waving at a person behind them?',
  },
  {
    surveyId: 'sing-in-car',
    surveyQuestion: 'Do you sing along at full volume when driving or commuting alone?',
    estimationQuestion: 'What percent of players sing along at full volume when driving or commuting alone?',
  },
  {
    surveyId: 'fold-vs-scrunch',
    surveyQuestion: 'Do you prefer savory snacks (chips, pretzels) over sweet snacks (cookies, chocolate)?',
    estimationQuestion: 'What percent of players prefer savory snacks over sweet snacks?',
  },
  {
    surveyId: 'turn-down-radio-park',
    surveyQuestion: 'Do you turn down the car music or podcast volume when looking for an address or parking spot?',
    estimationQuestion: 'What percent of players turn down the car music when looking for an address or parking spot?',
  },
  {
    surveyId: 'memorize-phone-numbers',
    surveyQuestion: 'Do you still know at least three friends or family phone numbers by heart?',
    estimationQuestion: 'What percent of players still know at least three friends or family phone numbers by heart?',
  },
  {
    surveyId: 'breakfast-for-dinner',
    surveyQuestion: 'Do you think breakfast foods taste better at dinnertime than in the morning?',
    estimationQuestion: 'What percent of players think breakfast foods taste better at dinnertime than in the morning?',
  },
  {
    surveyId: 'sleep-door-closed',
    surveyQuestion: 'Do you always close your bedroom door completely before going to sleep?',
    estimationQuestion: 'What percent of players always close their bedroom door completely before going to sleep?',
  },
  {
    surveyId: 'carry-reusable-bottle',
    surveyQuestion: 'Do you carry a reusable water bottle with you almost everywhere you go?',
    estimationQuestion: 'What percent of players carry a reusable water bottle with them almost everywhere they go?',
  },
  {
    surveyId: 'cancel-plans-relieved',
    surveyQuestion: 'Do you usually feel secretly relieved when someone cancels plans at the last minute?',
    estimationQuestion: 'What percent of players usually feel secretly relieved when plans are canceled last minute?',
  },
  {
    surveyId: 'check-weather-daily',
    surveyQuestion: 'Do you check the weather forecast every morning before getting dressed?',
    estimationQuestion: 'What percent of players check the weather forecast every morning before getting dressed?',
  },
  {
    surveyId: 'rewatch-favorite-show',
    surveyQuestion: 'Do you prefer rewatching comfort shows over starting a brand-new series?',
    estimationQuestion: 'What percent of players prefer rewatching comfort shows over starting a brand-new series?',
  },
  {
    surveyId: 'screenshot-instead-bookmark',
    surveyQuestion: 'Do you take screenshots of things to remember them instead of using bookmarks or notes?',
    estimationQuestion: 'What percent of players take screenshots to remember things instead of using bookmarks or notes?',
  },
]
