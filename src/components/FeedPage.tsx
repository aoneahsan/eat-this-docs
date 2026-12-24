import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import site from '@words/site.json';
import { day, ownPage, Rich } from '@site/src/words';

interface FeedItem { title: string; description: string; url: string; path: string; date: string }

/** The readable feed: every guide page, newest change first, with the RSS address for readers. */
export default function FeedPage({ items }: { items: FeedItem[] }) {
  return (
    <Layout title={site.feed.title} description={site.feed.description}>
      <main className="container margin-vert--lg">
        <h1>{site.feed.title}</h1>
        <p><Rich text={site.feed.lead} parts={{ feed: (x) => <a href={new URL(ownPage('/feed.xml')).pathname}>{x}</a> }} /></p>
        <ul>
          {items.map((i) => (
            <li key={i.url}><Link to={i.path}>{i.title}</Link> · {day(i.date)}<br /><span>{i.description}</span></li>
          ))}
        </ul>
      </main>
    </Layout>
  );
}
