import Copyright from '@theme-original/Footer/Copyright';
import type CopyrightType from '@theme/Footer/Copyright';
import type {WrapperProps} from '@docusaurus/types';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import LocaleDropdown from '@theme/NavbarItem/LocaleDropdownNavbarItem';

/** The footer's last line, with the language button first: the same list as the globe in the header. */
export default function CopyrightWrapper(props: WrapperProps<typeof CopyrightType>) {
  const {i18n: {locales}} = useDocusaurusContext();
  return (
    <div className="footer-last">
      {locales.length > 1 ? <LocaleDropdown mobile={false} position="left" items={[]} dropdownItemsBefore={[]} dropdownItemsAfter={[]} className="pick-language pick-language--named" /> : null}
      <Copyright {...props} />
    </div>
  );
}
