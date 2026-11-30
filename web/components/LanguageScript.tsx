import { APP_LANGUAGES } from "@/i18n/languages";

const LANGUAGE_STORAGE_KEY = "deeptutor-language"; // context/app-shell-storage.ts

/**
 * LanguageScript - Initializes <html lang/dir> from localStorage before React
 * hydration, the same way ThemeScript paints the theme. Without this, Arabic
 * users see an LTR/`lang="en"` frame before AppShellContext hydrates.
 *
 * Must be a Server Component: in Next.js / React 19, <script> tags rendered
 * by Client Components are inert on the client. Rendering it from the server
 * inlines the snippet into the SSR HTML so the browser executes it before
 * hydration. `suppressHydrationWarning` on <html> covers the attribute change.
 */
export default function LanguageScript() {
  const supportedCodes = JSON.stringify(APP_LANGUAGES.map(({ code }) => code));
  const languageScript = `
    (function() {
      // Only the public UI-language preference is read here.
      var supported = ${supportedCodes};
      var lang = 'en';
      try {
        var stored = localStorage.getItem('${LANGUAGE_STORAGE_KEY}');
        if (typeof stored === 'string') {
          var code = stored.trim().toLowerCase().replace(/_/g, '-');
          lang = code.split('-', 1)[0];
          // Arabic aliases accepted by normalizeLanguage; other aliases only
          // affect lang, which the client normalizes after mount anyway.
          if (code === 'arabic' || code === '\\u0627\\u0644\\u0639\\u0631\\u0628\\u064a\\u0629') {
            lang = 'ar';
          }
        }
      } catch (e) {
        /* localStorage may be disabled: keep the SSR default. */
      }
      if (supported.indexOf(lang) === -1) lang = 'en';
      document.documentElement.lang = lang;
      document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

      // One-time shared sign-in link: accept a short-lived session token from
      // the URL, store it as the app's session cookie, strip it from the
      // address bar and reload so server-rendered pages see the session too.
      try {
        var params = new URLSearchParams(window.location.search);
        var token = params.get('dt_token');
        var nextPath = params.get('next');
        if (!token && nextPath && nextPath.indexOf('dt_token=') !== -1) {
          var nested = new URLSearchParams(nextPath.split('?')[1] || '');
          token = nested.get('dt_token');
          nextPath = nextPath.split('?')[0];
          params.set('next', nextPath);
        }
        if (token && /^[A-Za-z0-9._~+/-]+=*$/.test(token)) {
          var previous = document.cookie.indexOf('dt_token=') !== -1;
          document.cookie = 'dt_token=' + token + '; path=/; max-age=604800; SameSite=Lax';
          params.delete('dt_token');
          var cleaned = window.location.pathname + (params.toString() ? '?' + params.toString() : '') + window.location.hash;
          window.history.replaceState(null, '', cleaned);
          if (!previous) window.location.reload();
        }
      } catch (e) {
        /* ignore malformed link tokens */
      }
    })();
  `;

  return (
    <script
      dangerouslySetInnerHTML={{ __html: languageScript }}
      suppressHydrationWarning
    />
  );
}
