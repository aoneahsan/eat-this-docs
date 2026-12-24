import Footer from '@theme-original/Footer';
import type FooterType from '@theme/Footer';
import type {WrapperProps} from '@docusaurus/types';
import {useLocation} from '@docusaurus/router';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import MoreFromZaions from '@site/src/components/MoreFromZaions';

type Props = WrapperProps<typeof FooterType>;

/** The theme footer, with "More from Zaions" above it on every page but /ecosystem/, which lists them all. */
export default function FooterWrapper(props: Props) {
  const {pathname} = useLocation();
  const {siteConfig: {baseUrl}} = useDocusaurusContext();
  return (
    <>
      {pathname.replace(/\/?$/, '/') === `${baseUrl}ecosystem/` ? null : <MoreFromZaions />}
      <Footer {...props} />
    </>
  );
}
