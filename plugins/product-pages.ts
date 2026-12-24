import {readFileSync} from 'node:fs';
import {relative, sep} from 'node:path';
import type {LoadContext, Plugin} from '@docusaurus/types';

/** One page for each of our other products: /ecosystem/<id>/, in the words of `src/words/<language>/ecosystem.json`. */
export default function productPages({baseUrl, generatedFilesDir}: LoadContext): Plugin {
  return {
    name: 'eatthis-product-pages',
    async contentLoaded({actions}) {
      const ids = Object.keys(JSON.parse(readFileSync('src/words/en/ecosystem.json', 'utf8')) as Record<string, unknown>).sort();
      for (const id of ids) {
        const file = await actions.createData(`${id}.json`, JSON.stringify({id}));
        actions.addRoute({path: `${baseUrl}ecosystem/${id}/`, component: '@site/src/components/ProductPage.tsx', modules: {product: `@generated/${relative(generatedFilesDir, file).split(sep).join('/')}`}, exact: true});
      }
    },
  };
}
