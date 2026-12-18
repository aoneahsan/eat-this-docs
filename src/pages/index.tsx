import Head from '@docusaurus/Head';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import {PRIMARY_PLATFORM} from '@site/src/data/platforms';

const APP = 'https://eatthis.aoneahsan.com';
/** The day this page's words last changed. Bump it with any change to the copy below. */
const UPDATED = '2026-12-18';

/** "Start here": the order a new reader needs the guide in. */
const START = [
  ['/guide/start/', 'Read Start here', 'what Eat This does in a minute, and the three things to set first.'],
  ['/guide/filters/', 'Set your diet and filters', 'diet, budget, allergens and preparation, which every list then follows.'],
  ['/guide/ways-in/', 'Pick a way in', 'Now, I need…, I’m feeling… or Search, and what each one shows.'],
  ['/guide/ranking/', 'See how a list is ranked', 'per serving, the 5% floor, and the three rows at the top.'],
] as const;

/** "Popular guides": each line is the guide's own description. */
const GUIDES = [
  ['/guide/sources/', 'Where the numbers come from', 'USDA FoodData Central, IFCT 2017 and the FDA daily values, with what’s still missing.'],
  ['/guide/evidence-and-safety/', 'Evidence and safety', 'How “I’m feeling…” pages grade evidence and check warning signs first.'],
  ['/guide/mother/', 'Mother & baby', 'Foods for trying for a baby, each week and trimester of pregnancy, and breastfeeding, with warning signs checked first.'],
  ['/guide/reminders/', 'Reminders', 'One food and one reason at the times you choose, quiet hours, and why one can arrive a few minutes late.'],
  ['/guide/daily-plan/', 'Daily plan', 'Five plain foods for today, one for each meal, with what the day adds up to.'],
  ['/guide/ask/', 'Ask and Speak', 'Ask a food question in your own words, typed or spoken. Answers use only foods from Eat This.'],
  ['/guide/account/', 'Your account', 'Sign in with Google to keep favourites, settings and reminder times on every device.'],
  ['/guide/plans-and-privacy/', 'Plans and privacy', 'What’s free, what Plus adds, and what Eat This keeps about you.'],
  ['/guide/compare/', 'Other apps compared', 'What 11 food and nutrition apps cost and do, read on their own pages, and how to use Eat This beside them.'],
  ['/guide/developers/', 'Eat This for developers', 'Your favourites, reminder times and food settings from a script, Claude or ChatGPT, your server or your calendar.'],
  ['/guide/faq/', 'Questions', 'Short answers to the questions people ask most.'],
] as const;

/** Shown on the page and, word for word, in the FAQPage JSON-LD. */
const FAQ = [
  ['Who is this guide for?', 'Anyone using Eat This who wants to know why an answer says what it says, and developers who read their own favourites, reminder times and food settings from a script or an assistant.'],
  ['Why is a food I eat often missing from a list?', 'A food counts only if one ordinary serving gives at least 5% of a day’s need. Lists are ranked per serving, not per 100 g, so a food you eat in small amounts can drop off.'],
  ['How sure is a suggestion on an “I’m feeling…” page?', 'Each food is graded strong, some or traditional, and warning signs are checked first. If one matches, the page tells you to see a doctor and lists no foods.'],
  ['Where do the numbers come from?', 'USDA FoodData Central (SR Legacy, April 2018) for 124 foods, the Indian Food Composition Tables 2017 for South Asian foods USDA lacks, and the FDA daily values. A value nobody measured shows as “not measured”, never zero.'],
  ['What does Plus cost?', 'Plus is $9.99 a month and Family is $8.99 per person a month, from 3 people. Every food, list and comparison stays free.'],
  ['Is this medical advice?', 'No. Eat This suggests foods and never diagnoses. Check with your doctor, especially if you’re pregnant, on medication or managing a condition.'],
] as const;

const faqLd = {'@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({'@type': 'Question', name: q, acceptedAnswer: {'@type': 'Answer', text: a}}))};
const crumbLd = {'@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{'@type': 'ListItem', position: 1, name: 'Eat This guide', item: 'https://eatthis-docs.aoneahsan.com/'}]};

export default function Home() {
  return (
    <Layout title="How Eat This works out every food answer" description="How Eat This ranks foods per serving, where each number comes from, how sure each suggestion is, and how to set your diet, reminders and plan.">
      <Head>
        <script type="application/ld+json">{JSON.stringify(faqLd)}</script>
        <script type="application/ld+json">{JSON.stringify(crumbLd)}</script>
      </Head>
      <main className="container margin-vert--xl">
        <h1>Eat This, and here’s why.</h1>
        <p className="hero__subtitle">The guide behind every answer: how a food gets on a list, where its number comes from, and when the app sends you to a doctor instead.</p>
        <p>
          Eat This names a plain, whole food for a nutrient, a feeling or the time of day, with the amount one serving gives, a cheap pick and one worth paying more for.
          This guide is the working behind that. It explains why lists are ranked per serving and not per 100 g, why a food needs to give at least 5% of a day’s need
          to count, and why a vegan list for vitamin B12 says there is no good plant source instead of offering a weak one. It shows which records the numbers come
          from, so you can check any of them yourself, and how the “I’m feeling…” pages grade their evidence and look for warning signs before they list a single food.
        </p>
        <p>
          It is written for people using the app, for parents reading the Mother &amp; baby pages week by week, and for developers who want their own favourites and
          reminder times in a script or an assistant. If you only want an answer, <a href={`${APP}/`} target="_blank" rel="noopener">go to the Eat This web app</a>; if
          you want to know whether to trust it, start below.
        </p>
        <p>
          <Link className="button button--primary button--lg margin-right--sm" to="/guide/start/">Start here</Link>
          <a className="button button--secondary button--lg" href={PRIMARY_PLATFORM.href} target="_blank" rel="noopener">Open the app</a>
        </p>
        <ul>
          <li><strong>128 whole foods</strong>, every value linked to USDA FoodData Central or IFCT 2017.</li>
          <li><strong>10 nutrients</strong>, each opening with the best food, the best cheap one and the one worth paying more for.</li>
          <li><strong>10 feelings</strong>, each checking warning signs before it lists a single food.</li>
        </ul>

        <h2 className="margin-top--xl">Start here</h2>
        <ol>{START.map(([to, title, line]) => <li key={to}><Link to={to}>{title}</Link>: {line}</li>)}</ol>

        <h2 className="margin-top--xl">Popular guides</h2>
        <ul className="home-guides">{GUIDES.map(([to, title, line]) => <li key={to}><Link to={to}>{title}</Link><br />{line}</li>)}</ul>

        <h2 className="margin-top--xl">Plans and where to get it</h2>
        <p>
          Everything to read is free and needs no account. <a href={`${APP}/pricing`} target="_blank" rel="noopener">See Eat This plans and prices</a> for what Plus and
          Family add. Eat This runs in the browser on any phone or computer; <a href={`${APP}/apps`} target="_blank" rel="noopener">Get Eat This</a> lists every place it
          is published.
        </p>

        <h2 className="margin-top--xl">Questions about this guide</h2>
        <dl className="home-faq">{FAQ.map(([q, a]) => <div key={q}><dt>{q}</dt><dd>{a}</dd></div>)}</dl>

        <p className="margin-top--xl"><small>Page last updated <time dateTime={UPDATED}>18 December 2026</time>. Built by <a href="https://aoneahsan.com/" target="_blank" rel="noopener">Ahsan Mahmood</a> at <a href="https://zaions.com/" target="_blank" rel="noopener">Zaions</a>.</small></p>
      </main>
    </Layout>
  );
}
