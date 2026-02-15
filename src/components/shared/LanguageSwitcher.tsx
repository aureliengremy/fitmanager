// Language Switcher Component
// Toggle between supported languages with database persistence
// Story 1.5: Language Preference Setting

import { useTranslation } from 'react-i18next';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supportedLanguages, languageNames, type SupportedLanguage } from '@/lib/i18n';
import { useAuth } from '@/hooks/use-auth';
import { useCoachProfile } from '@/hooks/use-coach-profile';

interface LanguageSwitcherProps {
  /** Show as buttons (default) or dropdown */
  variant?: 'buttons' | 'toggle';
}

export function LanguageSwitcher({ variant = 'buttons' }: LanguageSwitcherProps) {
  const { i18n } = useTranslation();
  const { user } = useAuth();
  const { updateLanguageAsync, isUpdatingLanguage } = useCoachProfile();

  const currentLanguage = (i18n.resolvedLanguage || 'en') as SupportedLanguage;

  const handleLanguageChange = async (lang: SupportedLanguage) => {
    if (lang === currentLanguage) return;

    // 1. Update UI immediately (optimistic)
    i18n.changeLanguage(lang);

    // 2. Persist to database if authenticated
    if (user) {
      try {
        await updateLanguageAsync({ language: lang });
      } catch {
        // Silent fail - localStorage already updated by i18n
        // User still sees correct language
      }
    }
  };

  if (variant === 'toggle') {
    // Simple toggle between languages
    const toggleLanguage = () => {
      const newLang = currentLanguage === 'en' ? 'fr' : 'en';
      handleLanguageChange(newLang);
    };

    return (
      <Button variant="outline" onClick={toggleLanguage} disabled={isUpdatingLanguage}>
        {isUpdatingLanguage ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          currentLanguage === 'en' ? 'Français' : 'English'
        )}
      </Button>
    );
  }

  // Button group for each language
  return (
    <div className="flex gap-2">
      {supportedLanguages.map((lang) => {
        const isActive = currentLanguage === lang;
        const isLoading = isUpdatingLanguage && !isActive;

        return (
          <Button
            key={lang}
            variant={isActive ? 'default' : 'outline'}
            onClick={() => handleLanguageChange(lang)}
            disabled={isUpdatingLanguage}
          >
            {isLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : null}
            {languageNames[lang]}
          </Button>
        );
      })}
    </div>
  );
}
