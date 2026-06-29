/** Dark TinyMCE chrome + editing surface for campaign description fields */

export const tinymceDarkChrome = {
  skin: 'oxide-dark',
  content_css: 'dark',
  content_style:
    'body { font-family: Helvetica, Arial, sans-serif; font-size: 16px; line-height: 1.6; color: #e2e8f0; background-color: #0f172a; margin: 12px; }',
};

const CAMPAIGN_PLUGINS = [
  'lists',
  'link',
  'autolink',
  'charmap',
];

/** Essential formatting only — keeps the toolbar easy to scan */
const CAMPAIGN_TOOLBAR = 'bold italic | bullist numlist | link | removeformat';

/** Shared init — no status bar (p / word count / resize grip) for a cleaner dark UI */
export function buildTinymceCampaignInit() {
  return {
    ...tinymceDarkChrome,
    height: 420,
    menubar: false,
    statusbar: false,
    resize: false,
    elementpath: false,
    branding: false,
    plugins: CAMPAIGN_PLUGINS,
    toolbar: CAMPAIGN_TOOLBAR,
    toolbar_mode: 'wrap',
    toolbar_sticky: false,
    help_accessibility: false,
    placeholder: 'Write your campaign description for consumers…',
  };
}
