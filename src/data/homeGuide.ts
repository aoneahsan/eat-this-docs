/**
 * The docs home's long read (projects-finalization-record#4, 21 December 2026), written for someone using Eat This:
 * setting it up, a first answer worked through, the ideas behind it, accounts, a glossary and what to do when
 * something looks wrong. Every number is the app's own (eat-this/src/data/catalogue-v1.json, src/lib/plans.ts).
 */

export interface Step { title: string; body: string }
export interface Idea { title: string; body: string; to: string; more: string }
export interface Term { term: string; meaning: string }
export interface Fix { see: string; why: string; to?: string; read?: string }

export const APP = 'https://eatthis.aoneahsan.com';

export const SETUP_LEAD = 'Five choices, most of them one tap, and every one can be changed later under Settings. The middle three are on the welcome screen the first time you open the app. Here’s what each one changes.';

export const SETUP: readonly Step[] = [
  { title: 'Open the app', body: 'Go to eatthis.aoneahsan.com in any browser. On a phone, use the browser’s Add to Home screen or Install so it opens like an app. There’s nothing to download and no account to make.' },
  { title: 'Pick your diet', body: 'Everything, vegetarian (plants and dairy), eggetarian (plus eggs), vegan (plants only) or pescatarian (no meat). It shapes more than any other choice, so pick the one you follow most days, not the one you’re aiming for.' },
  { title: 'Leave out what you can’t eat', body: 'Dairy, eggs, gluten, tree nuts, peanuts, soy, sesame, fish or shellfish. A food with any of them drops off every list, every search result and every Now pick.' },
  { title: 'Say how much price matters', body: 'Keep it cheap, or best regardless. Any single list can be narrowed again from its own filter bar: any price, cheap only, or up to moderate.' },
  { title: 'Decide about signing in', body: 'You don’t have to. Without an account your settings stay in this browser. Sign in with Google when you want them, your favourites and your reminder times on another device too, or when 3 AI questions a day isn’t enough (signed in, it’s 10).' },
];

export const SETUP_NOTE = 'Reminders are the one exception. They arrive only from the Android app, which is still in testing and not on Google Play. In a browser you can set the times, and they wait there.';

export const FIRST_LEAD = 'Say you eat vegetarian, someone has told you to get more protein, and you want to know what that means at the market. This is what Eat This shows, with its real numbers.';

export const FIRST: readonly Step[] = [
  { title: 'Open I need… and pick Protein', body: 'With your diet set to vegetarian, the page opens with three picks and then the top 10. On that diet, 44 foods clear the 5% floor for protein.' },
  { title: 'Read the three rows', body: 'Best: cooked soybeans, 31 g of protein in a cup. Best cheap: cooked red lentils (masoor daal), 17.9 g a cup. Worth paying more for: edamame, 18.5 g a cup. The line under edamame says the extra money buys 0.6 g more than the lentils, and saying that plainly is the whole point of the row.' },
  { title: 'Open the food', body: 'Tap red lentils. The page leads with what a cup gives most of against a day’s need, which for lentils is fibre: 15.6 g, 56% of a day. The full table for that same cup follows, with 17.9 g of protein (about 36% of a day’s 50 g) and 6.6 mg of iron, and the source chip, USDA FDC 172421, opens the record itself.' },
  { title: 'Hold it against what you already eat', body: 'Put chickpeas beside it in Compare: 14.5 g a cup cooked. Switch to per 100 g if you want density rather than a plate’s worth.' },
  { title: 'Turn it into an amount', body: '30 g of protein from daal alone is about 1.7 cups cooked; the serving slider on the app’s home page does that sum for eggs, daal, paneer and yogurt. How much protein you need in the first place is a different sum, and the protein calculator on ZTools does it.' },
];

export const FIRST_NOTE = 'None of this is a target for you personally. A suggestion, not a diagnosis: check with your doctor, especially if you’re pregnant, on medication or managing a condition.';

export const WAYS_LEAD = 'The four ways in reach the same food pages. Which one to open depends on what you walked in with.';

export const WAYS: readonly Term[] = [
  { term: 'You know the time, not the food', meaning: 'Open Now. It reads your clock, picks the part of the day you’re in (seven of them, early morning to late night) and shows three to five foods for the nutrient that part leads with: protein at breakfast, vitamin C mid-morning, iron at lunch.' },
  { term: 'You know the nutrient', meaning: 'Open I need… and pick one of the ten. Omega-3 has two tabs, plant ALA and fish EPA plus DHA, because they aren’t the same thing.' },
  { term: 'You know how you feel', meaning: 'Open I’m feeling…. The warning signs come before any food, and each food that follows carries its evidence grade and a link to the study behind it.' },
  { term: 'You know the food', meaning: 'Search, in English or the market name: daal, methi, anday, makhana. Small typos still find it.' },
];

export const IDEAS_LEAD = 'Most questions about an answer come back to one of these. Each has a guide page of its own.';

export const IDEAS: readonly Idea[] = [
  { title: 'Serving first', body: 'Lists go by one ordinary serving, never by 100 g, because nobody eats 100 g of chia seeds in a sitting. The serving weight comes from the same dataset as the nutrients, so the two match.', to: '/guide/ranking/', more: 'How we rank' },
  { title: 'The 5% floor', body: 'A food counts as a source only when one serving gives at least 5% of a day’s need. For omega-3 that’s 0.1 g of plant ALA, or 0.05 g of fish EPA and DHA. It’s why a food with a good name can still be missing.', to: '/guide/ranking/', more: 'How we rank' },
  { title: 'Three picks and the price bands', body: 'Best, Best cheap and Worth paying more for, the last never repeating the other two. Price is a band (cheap, moderate or premium) for Pakistan, checked on 9 November 2026, because a rupee price from one market is wrong in the next.', to: '/guide/ranking/', more: 'How we rank' },
  { title: 'Daily values', body: 'Shares of a day are measured against the FDA daily values: protein 50 g, vitamin B12 2.4 µg, vitamin C 90 mg, iron 18 mg, calcium 1,300 mg, magnesium 420 mg, fibre 28 g, zinc 11 mg, vitamin D 20 µg. They’re a general yardstick, not your own need.', to: '/guide/sources/', more: 'Where the numbers come from' },
  { title: 'Evidence grades', body: 'On I’m feeling… pages every food is graded. Strong: a guideline, position stand or WHO statement backs it. Some: at least one trial or review, often of a supplement or extract, and the page says which. Traditional: common use, no good trial, listed last.', to: '/guide/evidence-and-safety/', more: 'Evidence and safety' },
  { title: 'Three levels of warning sign', body: 'Signs come from NHS condition pages. An emergency sign tells you to call your local emergency number and shows no food. A see-a-doctor-today sign shows no food either. A book-a-doctor sign puts that advice first, with the foods below it.', to: '/guide/evidence-and-safety/', more: 'Evidence and safety' },
  { title: 'Not measured is not zero', body: 'When a dataset never measured a value, the page prints “not measured”. IFCT 2017 has no vitamin B12 figures, so paneer and rohu show that instead of a misleading 0.', to: '/guide/sources/', more: 'Where the numbers come from' },
  { title: 'Your Mother & baby stage stays put', body: 'Choosing trying for a baby, a pregnancy week or breastfeeding only changes what you see. The choice is kept on that one device and never sent, so Eat This holds no health data about you.', to: '/guide/mother/', more: 'Mother & baby' },
];

export const ACCOUNT: readonly string[] = [
  'Reading never needs an account. What an account changes is where your things live. Without one, your diet, filters, favourites and reminder times sit in the browser or phone you set them on. Sign in with Google and they’re kept with your account, so a new device starts where the last one left off. The first time you sign in, whatever that device already had goes up to the account.',
  'Ask questions are counted per day: 3 as a guest, 10 signed in, 50 on Plus and 60 each on Family. The count resets every morning. The daily plan, five foods for today with one per meal, is Plus and Family only, with a preview on Free.',
  'Family is for a household of 3 or more. The person paying invites the others by email from Account → Family; each one signs in with Google using that address and keeps their own diet, reminders and favourites. The person paying sees who has joined, never anyone’s settings.',
  'Every 3 friends who sign up with your invite link and confirm their email earn you a month of Plus, up to 6 months a year. Plans are paid by card on Polar’s checkout page, on the web; the Android app doesn’t sell them.',
  'To leave, open Delete your account in the app, type delete and confirm. Your profile, favourites, reminders, usage, invite rewards and Family place go at once. If you can’t get into the Google account any more, write to aoneahsan@gmail.com with the address it used, and it’s deleted within 30 days.',
];

export const GLOSSARY: readonly Term[] = [
  { term: 'Now', meaning: 'Foods for the part of the day you’re in, from the clock on your device.' },
  { term: 'I need… · I’m feeling…', meaning: 'The nutrient way in and the feeling way in.' },
  { term: 'Serving', meaning: 'The amount eaten at once: 1 large egg, a 1 oz handful, 1 cup cooked.' },
  { term: 'Best · Best cheap · Worth paying more for', meaning: 'The three rows that open every nutrient list.' },
  { term: 'Price band', meaning: 'Cheap, moderate or premium, for Pakistan, on a checked date.' },
  { term: '5% floor', meaning: 'The share of a day one serving must give for a food to count.' },
  { term: 'Daily value', meaning: 'The FDA’s amount for a day, used to work out each share.' },
  { term: 'Evidence grade', meaning: 'Strong, some or traditional, beside each food on a feeling page.' },
  { term: 'Warning sign', meaning: 'A symptom that means a doctor, checked before any food is shown.' },
  { term: 'Source chip', meaning: 'The label on a number naming its record, such as USDA FDC 173424.' },
  { term: 'Not measured', meaning: 'A value the dataset never measured. Never shown as zero.' },
  { term: 'Stage', meaning: 'Trying, a trimester or week of pregnancy, or breastfeeding, kept on your device.' },
  { term: 'Quiet hours', meaning: 'When reminders stay silent: 22:00 to 07:00 until you change them.' },
  { term: 'Daily plan', meaning: 'Five foods for today, one a meal, on Plus and Family.' },
  { term: 'Plus · Family', meaning: 'The paid plans. Everything to read stays free without them.' },
  { term: 'Access key', meaning: 'A key that lets your own script or app use your favourites and reminder times.' },
];

export const FIXES: readonly Fix[] = [
  { see: 'A food you eat a lot isn’t on a list', why: 'One serving gives under 5% of a day’s need, or one of your filters hides it.', to: '/guide/ranking/', read: 'How we rank' },
  { see: 'The vegan list for vitamin B12 is empty', why: 'No natural plant food on the list gives a meaningful amount, and the page says so on purpose.', to: '/guide/filters/', read: 'Filters' },
  { see: 'A spice or herb has a page but never ranks', why: 'Spices, herbs, drinks and honey aren’t ranked; the amounts people use are too small to count.', to: '/guide/ranking/', read: 'How we rank' },
  { see: 'An I’m feeling… page shows no foods', why: 'A warning sign you picked is an emergency or same-day one, so the page sends you to a doctor instead.', to: '/guide/evidence-and-safety/', read: 'Evidence and safety' },
  { see: 'A value says “not measured”', why: 'The dataset never measured it, and Eat This won’t print a zero it doesn’t have.', to: '/guide/sources/', read: 'Where the numbers come from' },
  { see: 'A reminder didn’t arrive', why: 'Reminders come only from the Android app. Check that notifications are allowed and the time isn’t inside quiet hours. A few minutes late is normal.', to: '/guide/reminders/', read: 'Reminders' },
  { see: 'Ask says you’re out of questions', why: 'The day’s count is used up. It resets every morning, and signing in raises it from 3 to 10.', to: '/guide/ask/', read: 'Ask and Speak' },
  { see: 'Favourites are missing on a new phone', why: 'They were saved on the old device without an account. Sign in there first so they go up to your account.', to: '/guide/account/', read: 'Your account' },
  { see: 'There’s no way to pay in the Android app', why: 'Plans are sold on the web only, on Polar’s checkout page.', to: '/guide/plans-and-privacy/', read: 'Plans and privacy' },
  { see: 'Your pregnancy week went back to the start', why: 'The stage is kept on the device you picked it on and never synced, so another device or a cleared browser starts fresh.', to: '/guide/mother/', read: 'Mother & baby' },
  { see: 'A full-screen message about the connection', why: 'Eat This needs a connection and keeps no pages offline. The message lifts by itself once you’re back online.' },
];

export const DEVELOPERS = 'Whatever you can save in Eat This (favourites, reminder times and food settings) can also be read and changed from outside it, on every plan, Free included: an access key for your own script, an assistant such as Claude or ChatGPT, webhooks to your own server, and a calendar feed of your reminder times. Removing anything from outside is off unless you tick it, and even then it waits for you to press Remove in Eat This.';

export const WHO = 'The Zaions team writes this guide beside the app and changes a page when the app changes. Ahsan Mahmood built Eat This; his reasons and the dated history since 9 November 2026 are on the about page.';

export const MOTHER: readonly string[] = [
  'Mother & baby has three stages: trying for a baby, pregnancy (by trimester and by each of its 42 weeks) and breastfeeding. Pick a stage and the daily needs, the foods and the limits follow it. Pick a week and you get that week’s own page.',
  'Sixteen feelings and conditions sit under it, from feeling sick and heartburn to leg cramps, low iron and the last weeks from 36 on. Each starts with its warning signs, and a matching sign means who to contact, not a food list.',
  'Some foods change status in pregnancy. Liver is on the avoid list, oily fish is limited to two cooked servings a week, and milk, yogurt and paneer are fine when pasteurised, each with the NHS page it comes from. Folic acid and vitamin D come up too, but Eat This never gives an amount: that’s for your doctor, midwife or pharmacist.',
];
