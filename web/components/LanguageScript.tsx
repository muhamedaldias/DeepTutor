import { APP_LANGUAGES } from "@/i18n/languages";

const LANGUAGE_STORAGE_KEY = "deeptutor-language"; // context/app-shell-storage.ts

/**
 * Sets `<html lang/dir>` from the stored UI preference before React hydrates,
 * the same way ThemeScript paints the theme. Without it an Arabic user sees an
 * `lang="en"` LTR frame until AppShellContext resolves the language.
 *
 * Must stay a Server Component: a `<script>` rendered by a Client Component is
 * inert on the client. `suppressHydrationWarning` on <html> covers the change.
 */
export default function LanguageScript() {
  const supportedCodes = JSON.stringify(APP_LANGUAGES.map(({ code }) => code));
  const languageScript = `
    (function() {
      var supported = ${supportedCodes};
      var lang = 'en';
      try {
        var stored = localStorage.getItem('${LANGUAGE_STORAGE_KEY}');
        if (typeof stored === 'string') {
          var code = stored.trim().toLowerCase().replace(/_/g, '-');
          lang = code.split('-', 1)[0];
          if (code === 'arabic' || code === '\\u0627\\u0644\\u0639\\u0631\\u0628\\u064a\\u0629') lang = 'ar';
        }
      } catch (e) {
        /* storage disabled: keep the SSR default */
      }
      if (supported.indexOf(lang) === -1) lang = 'en';
      document.documentElement.lang = lang;
      document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    })();
  `;

  return (
    <script
      dangerouslySetInnerHTML={{ __html: languageScript }}
      suppressHydrationWarning
    />
  );
}
