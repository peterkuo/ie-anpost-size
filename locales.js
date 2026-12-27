'use strict';

const APP_LANGS = ['en'];

const messages = {
  en: {
    name: 'English',
    appTitle: 'An Post Size & Rate Calc',
    pastTitle: 'Version history',
    pastCurrent: 'Current version',
    pastHint: 'Open a fixed version in a new tab with separate settings, or download its HTML file. Your current app stays unchanged.',
    openPast: 'Open',
    savePast: 'Download',
    pastAll: 'Show all versions',
    pastLoading: 'Loading…',
    pastEmpty: 'No earlier versions available.',
    pastUnavailable: 'Connect to the internet and reopen version history to retry.',
    language: 'Language',
    auto: 'Automatic',
    help: 'Help & An Post Tariff Guide',
    close: 'Close',
    installApple: 'In Safari, tap Share → Add to Home Screen → Add.',
    installAndroid: 'In Chrome, open the ⋮ menu and choose Install or Add to Home screen. Follow the prompts.',
    download: 'Download offline HTML',
    browserUpdates: 'Your browser checks for updates when you open this page.',
    updates: 'To update this installed app, select “Check for updates and install”. The new version takes effect next time you open it.',
    downloadHelp: 'Save the current version as an offline HTML file. This does not update the installed app. Download again for a newer version.',
    fixedVersion: 'The HTML file never updates itself, even online. Download it again for a newer version.',
    author: 'TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.',
    feedback: 'Report issue / suggestion / wish',
    moreApps: 'More apps by TaiOne ↗',
    moreAppsAria: 'More apps by TaiOne (opens in a new tab)',
    share: 'Share',
    shareCopied: 'Link copied.',
    shareFailed: 'Unable to share or copy the link.',
    clear: 'Clear',
    reset: 'Reset',
    undo: 'Undo',
    loadSample: 'Sample (A4)',
    tabInputs: 'Size & Weight',
    tabResults: 'Format & Rates',
    checkUpdate: 'Check for updates and install',
    checking: 'Checking…',
    latest: 'Already up to date.',
    updated: 'Update saved. It will apply next time you open the app.',
    updateFailed: 'Update failed. Try again when online.',
    reviewDueNotice: 'Tariffs shown reflect An Post 2026 rates (review due {date}). Please verify latest anpost.com announcements; calculation remains open.',
    inputsTitle: 'Dimensions & Weight',
    shapeLabel: 'Item Shape',
    shapeBox: 'Box / Flat',
    shapeTube: 'Poster Tube',
    presetsLabel: 'Quick Irish Presets',
    dimLength: 'Length',
    dimWidth: 'Width',
    dimDiameter: 'Diameter',
    dimDepth: 'Thickness',
    weightLabel: 'Weight',
    optionsSummary: 'Volumetric & Express Cover Options',
    volumetricToggle: 'Apply parcel volumetric weight (L × W × D ÷ 6,000)',
    expressCoverToggle: 'Add Express Post signature & €350 cover (+€2.00 ROI)',
    ratesHeading: 'Domestic Rates (ROI & NI)',
    copySummary: 'Copy summary',
    printA4: 'Print / A4',
    exportCsv: 'CSV',
    summaryCopied: 'Size & rate summary copied.',
    csvExported: 'CSV downloaded.',
    sampleLoaded: 'Loaded A4 Envelope sample.',
    clearedDone: 'Inputs cleared.',
    resetDone: 'Reset to A4 Envelope default.',
    disclaimerShort: 'For local calculation reference only · Not formal legal, tax, or postal advice · An Post domestic rates effective 3 Feb 2026 (anpost.com).',
    rulesHeading: 'An Post Domestic Rules (ROI & NI)',
    rulesBody1: 'Dimensions are sorted longest-to-shortest automatically. Letter: up to 23.5 × 16.2 × 0.5 cm (max 100 g). Large Envelope: up to 40.0 × 30.0 × 2.5 cm (max 500 g). Minimum flat size is 14.0 × 9.0 cm.',
    rulesBody2: 'Packet: box L+W+D ≤ 90.0 cm (max side 60.0 cm) or tube L + 2×Diameter < 104.0 cm (max side 90.0 cm), up to 2 kg. Parcel: max length 150.0 cm, L + Girth ≤ 300.0 cm, up to 20 kg (higher of physical or L×W×D÷6,000 volumetric weight applies).',
    disclaimerHeading: 'Disclaimer & Applicable Region',
    disclaimerBody: 'Applicable to Ireland (IE) domestic postage (Republic of Ireland & Northern Ireland Zone 1) only. Provided strictly for local estimation reference — not formal legal, tax, or official postal advice. Source: An Post (anpost.com), Tariff Effective 3 February 2026.'
  }
};

function matchLanguage(tag) {
  if (!tag) return;
  const base = String(tag).toLowerCase().replaceAll('_', '-').split('-')[0];
  if (Object.hasOwn(messages, base)) return base;
}

function detectLanguage(preferences, language) {
  const primary = preferences?.[0] || language;
  return matchLanguage(primary) || 'en';
}

if (typeof module !== 'undefined') module.exports = { APP_LANGS, messages, matchLanguage, detectLanguage };
