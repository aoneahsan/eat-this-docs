import {readdirSync} from 'node:fs';
import type {Plugin} from '@docusaurus/types';

/** One page for each of our other products: /ecosystem/<id>/, from `src/content/ecosystem/<id>.json`. */
export default function productPages(): Plugin {
  return {
    name: 'eatthis-product-pages',
    contentLoaded({actions}) {
      for (const file of readdirSync('src/content/ecosystem').sort()) {
        actions.addRoute({path: `/ecosystem/${file.replace(/\.json$/, '')}/`, component: '@site/src/components/ProductPage.tsx', modules: {words: `@site/src/content/ecosystem/${file}`}, exact: true});
      }
    },
  };
}
