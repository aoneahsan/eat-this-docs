/**
 * "More from Zaions" for this guide (standard aoneahsan-cccs-ecosystem-showcase): every other production product, from
 * `projects-finalization-record/ecosystem/products.json` (commit 18807c9, as vendored in `eat-this/src/data/ecosystem.json`).
 * Never Eat This itself, SNGDC, the notebook or FilesHub. Each line is this guide's own, written from the roster's facts.
 */
export interface EcoProduct {
  id: string;
  name: string;
  visitName?: string;
  category: string;
  liveUrl: string;
  docsUrl: string | null;
  line: string;
}

export const ECOSYSTEM: readonly EcoProduct[] = [
  {
    "id": "rentparty",
    "name": "Rent Party",
    "category": "web-app",
    "liveUrl": "https://rentparty.aoneahsan.com",
    "docsUrl": "https://rentparty-docs.aoneahsan.com",
    "line": "Deeds stay where they were when a paused Rent Party game resumes, and the app runs the bank."
  },
  {
    "id": "lifewell",
    "name": "LifeWell",
    "category": "web-app",
    "liveUrl": "https://lifewell.aoneahsan.com",
    "docsUrl": "https://lifewell-docs.aoneahsan.com",
    "line": "Generations deep: LifeWell's family tree grows, with photos and notes filed beside each person and day."
  },
  {
    "id": "native-update",
    "name": "Native Update",
    "category": "saas-package",
    "liveUrl": "https://nativeupdate.aoneahsan.com",
    "docsUrl": "https://nativeupdate-docs.aoneahsan.com",
    "line": "Three SDKs: Capacitor bundles, Flutter images and config, and React Native JavaScript, all updated over the air."
  },
  {
    "id": "aoneahsan-portfolio",
    "name": "Ahsan Mahmood",
    "category": "portfolio",
    "liveUrl": "https://aoneahsan.com",
    "docsUrl": "https://docs.aoneahsan.com",
    "line": "Eight years and counting: production software shipped since January 2018 by the developer of Eat This.",
    "visitName": "aoneahsan.com"
  },
  {
    "id": "labflow",
    "name": "LabFlow",
    "category": "web-app",
    "liveUrl": "https://labflow.aoneahsan.com",
    "docsUrl": "https://labflow-docs.aoneahsan.com",
    "line": "Draft to released: LabFlow's validation workflow, with billing, inventory and quality control built in."
  },
  {
    "id": "video-controls-plus",
    "name": "Video Controls Plus",
    "category": "browser-extension",
    "liveUrl": "https://vcpeai.aoneahsan.com",
    "docsUrl": "https://vcpeai-docs.aoneahsan.com",
    "line": "0.1× to 16× speed, audio boost to 400% and 40+ shortcuts for any HTML5 video."
  },
  {
    "id": "ztools",
    "name": "ZTools",
    "category": "web-app",
    "liveUrl": "https://ztools.zaions.com",
    "docsUrl": "https://ztools-docs.zaions.com",
    "line": "A random picker that runs in your browser is one of ZTools' formatters, converters and generators."
  },
  {
    "id": "windowsweep",
    "name": "windowsweep",
    "category": "desktop-app-cli",
    "liveUrl": "https://windowsweep.aoneahsan.com",
    "docsUrl": null,
    "line": "Two ways in, npx or a Windows desktop app, aimed at the package, build and browser caches a disk fills up with."
  },
  {
    "id": "achat",
    "name": "AchatAI",
    "category": "web-app",
    "liveUrl": "https://achat.aoneahsan.com",
    "docsUrl": "https://achat-docs.aoneahsan.com",
    "line": "Zero phone numbers needed: AchatAI finds people by username, invite link or QR code."
  },
  {
    "id": "clearhire",
    "name": "ClearHire",
    "category": "web-app",
    "liveUrl": "https://clearhire.aoneahsan.com",
    "docsUrl": "https://clearhire-docs.aoneahsan.com",
    "line": "50+ career tools, a salary calculator among them, sit beside ClearHire's resume builder."
  },
  {
    "id": "netcage",
    "name": "NetCage",
    "category": "mobile-app",
    "liveUrl": "https://netcage.aoneahsan.com",
    "docsUrl": "https://netcage-docs.aoneahsan.com",
    "line": "Days and times on a profile decide when NetCage's per-app network rules apply."
  },
  {
    "id": "habitforge",
    "name": "HabitForge",
    "category": "web-app",
    "liveUrl": "https://habitforge.aoneahsan.com",
    "docsUrl": "https://habitforge-docs.aoneahsan.com",
    "line": "Every check-in thickens HabitForge's rope; a skipped day leaves a visible fray."
  },
  {
    "id": "empora",
    "name": "Empora",
    "category": "wordpress-plugin-saas",
    "liveUrl": "https://empora.aoneahsan.com",
    "docsUrl": "https://empora-docs.aoneahsan.com",
    "line": "Zero modules are on until a WooCommerce merchant picks them; Empora's web dashboard holds the licences."
  },
  {
    "id": "trizlink",
    "name": "Trizlink",
    "category": "web-app",
    "liveUrl": "https://trizlink.com",
    "docsUrl": "https://docs.trizlink.com",
    "line": "One slug you pick stays put while its destination changes, so a printed Trizlink keeps working."
  },
  {
    "id": "callvault",
    "name": "CallVault",
    "category": "mobile-app",
    "liveUrl": "https://callvault.aoneahsan.com",
    "docsUrl": "https://callvault-docs.aoneahsan.com",
    "line": "Playback, search, notes and export: the four things CallVault's on-phone library does with a recording."
  },
  {
    "id": "pregnancypal",
    "name": "PregnancyPal",
    "category": "web-app",
    "liveUrl": "https://pregnancypal.aoneahsan.com",
    "docsUrl": "https://pregnancypal-docs.aoneahsan.com",
    "line": "One page: the doctor-visit report PregnancyPal builds from logged blood pressure, kicks and visits."
  },
  {
    "id": "tilawah",
    "name": "Tilawah",
    "category": "web-app",
    "liveUrl": "https://tilawah.aoneahsan.com",
    "docsUrl": null,
    "line": "One-on-one live recitation, booked in your own timezone, alongside recorded Tajweed lessons."
  },
  {
    "id": "macleanup",
    "name": "macleanup",
    "category": "desktop-app-cli",
    "liveUrl": "https://macleanup.aoneahsan.com",
    "docsUrl": "https://macleanup-docs.aoneahsan.com",
    "line": "28 numbered sections; some move files to the Trash and some delete for good, and each says which."
  },
  {
    "id": "linux-cleanup",
    "name": "linux-cleanup",
    "category": "desktop-app-cli",
    "liveUrl": "https://linux-cleanup.aoneahsan.com/",
    "docsUrl": "https://linux-cleanup-docs.aoneahsan.com/",
    "line": "MIT-licensed; its scan and dry run never delete, and a receipt follows every real run."
  },
  {
    "id": "waylock",
    "name": "Waylock",
    "category": "mobile-app",
    "liveUrl": "https://waylock.aoneahsan.com",
    "docsUrl": "https://waylock-docs.aoneahsan.com",
    "line": "One chosen stop held in place while the rest are reordered around it: a control Waylock plans."
  },
  {
    "id": "capacitor-auth-manager",
    "name": "Capacitor Auth Manager",
    "category": "package",
    "liveUrl": "https://www.npmjs.com/package/capacitor-auth-manager",
    "docsUrl": "https://capacitor-auth-manager-docs.aoneahsan.com",
    "line": "Version 4.x enables one provider, Google, and needs no Firebase dependency."
  },
  {
    "id": "slackvault",
    "name": "SlackVault",
    "category": "web-app",
    "liveUrl": "https://slackvault.aoneahsan.com",
    "docsUrl": "https://slackvault-docs.aoneahsan.com",
    "line": "Zero dollars, one plan, no seat count: a team's Slack history kept in a Firebase project it owns."
  },
  {
    "id": "smsapp",
    "name": "SMS App",
    "category": "mobile-app",
    "liveUrl": "https://smsapp.aoneahsan.com",
    "docsUrl": "https://smsapp-docs.aoneahsan.com",
    "line": "A CSV file, your contacts or typed numbers become one SMS job that waits until you release it."
  },
  {
    "id": "strata-storage",
    "name": "Strata Storage",
    "category": "package",
    "liveUrl": "https://stratastorage.aoneahsan.com",
    "docsUrl": "https://stratastorage-docs.aoneahsan.com",
    "line": "Zero dependencies, with the iOS Keychain and Android encrypted preferences for secure values."
  }
];

/** The cards above the footer on every page: the twenty main products (plugins/seo-contract.mts checks the count). */
export const ECOSYSTEM_SECTION = ECOSYSTEM.slice(0, 20);

export const CATEGORY: Record<string, string> = {
  "portfolio": "Portfolio",
  "web-app": "Web app",
  "mobile-app": "Android app",
  "package": "Developer package",
  "desktop-app-cli": "Desktop and command line",
  "browser-extension": "Browser extension",
  "saas-package": "Developer service",
  "wordpress-plugin-saas": "WordPress plugin"
};
