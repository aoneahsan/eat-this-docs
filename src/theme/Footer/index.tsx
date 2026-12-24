import Footer from '@theme-original/Footer';
import type FooterType from '@theme/Footer';
import type {WrapperProps} from '@docusaurus/types';
import {useLocation} from '@docusaurus/router';
import MoreFromZaions from '@site/src/components/MoreFromZaions';

type Props = WrapperProps<typeof FooterType>;

/** The theme footer, with "More from Zaions" above it on every page but /ecosystem/, which lists them all. */
export default function FooterWrapper(props: Props) {
  const {pathname} = useLocation();
  return (
    <>
      {/^\/ecosystem\/?$/.test(pathname) ? null : <MoreFromZaions />}
      <Footer {...props} />
    </>
  );
}
