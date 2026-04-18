import { useTranslation } from 'react-i18next'
import { AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface ErrorFallbackProps {
  error: Error
  onReset?: () => void
}

export function ErrorFallback({ error, onReset }: ErrorFallbackProps) {
  const { t } = useTranslation()

  return (
    <div className="flex min-h-[50vh] items-center justify-center p-6">
      <div className="max-w-md text-center space-y-4">
        <AlertTriangle className="mx-auto h-12 w-12 text-destructive" />
        <h2 className="text-xl font-semibold">{t('errors.boundary.title', 'Something went wrong')}</h2>
        <p className="text-muted-foreground text-sm">
          {t('errors.boundary.description', 'An unexpected error occurred. Please try again.')}
        </p>
        {import.meta.env.DEV && (
          <pre className="mt-4 rounded-md bg-muted p-4 text-left text-xs overflow-auto max-h-40">
            {error.message}
          </pre>
        )}
        <div className="flex justify-center gap-3 pt-2">
          {onReset && (
            <Button variant="outline" onClick={onReset}>
              {t('errors.boundary.retry', 'Retry')}
            </Button>
          )}
          <Button onClick={() => window.location.replace('/')}>
            {t('errors.boundary.home', 'Go home')}
          </Button>
        </div>
      </div>
    </div>
  )
}
