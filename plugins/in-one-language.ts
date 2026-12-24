import path from 'node:path';
import type {LoadContext, Plugin} from '@docusaurus/types';

/** Points `@words` at the folder of the language being built and tells the code which one it is (`src/words/index.tsx`). */
export default function inOneLanguage({siteDir, i18n}: LoadContext): Plugin {
  return {
    name: 'eatthis-in-one-language',
    configureWebpack: (_config, _isServer, {currentBundler}) => ({
      resolve: {alias: {'@words': path.join(siteDir, 'src/words', i18n.currentLocale)}},
      plugins: [new currentBundler.instance.DefinePlugin({'process.env.DOCS_LANG': JSON.stringify(i18n.currentLocale)})],
    }),
  };
}
