// ProgramPicker Component
// Story 5.1: Assign Program to Client
// Story 5.3: Set Program Start Date
// Modal dialog to select a program and start date to assign to a client

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Search, Calendar, Loader2, Check, AlertTriangle } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { usePrograms } from '@/hooks/use-programs';
import type { Program } from '@/types/database';

interface ProgramPickerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (programId: string, startDate: Date) => void;
  currentProgramId?: string | null;
  isLoading?: boolean;
}

// Format date to YYYY-MM-DD for input[type="date"]
function formatDateForInput(date: Date): string {
  return date.toISOString().split('T')[0];
}

export function ProgramPicker({
  open,
  onOpenChange,
  onSelect,
  currentProgramId,
  isLoading = false,
}: ProgramPickerProps) {
  const { t } = useTranslation();
  const { programs, isLoading: programsLoading } = usePrograms();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProgramId, setSelectedProgramId] = useState<string | null>(null);
  const [startDate, setStartDate] = useState<string>(formatDateForInput(new Date()));
  const [showReplaceWarning, setShowReplaceWarning] = useState(false);

  const filteredPrograms = programs.filter((program) =>
    program.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleProgramClick = (program: Program) => {
    setSelectedProgramId(program.id);
  };

  const handleConfirm = () => {
    if (!selectedProgramId) return;

    // If client already has a different program, show warning
    if (currentProgramId && currentProgramId !== selectedProgramId && !showReplaceWarning) {
      setShowReplaceWarning(true);
      return;
    }

    onSelect(selectedProgramId, new Date(startDate));
    handleClose();
  };

  const handleClose = () => {
    setSearchQuery('');
    setSelectedProgramId(null);
    setStartDate(formatDateForInput(new Date()));
    setShowReplaceWarning(false);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px] max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>{t('programAssignment.pickProgram')}</DialogTitle>
          <DialogDescription>{t('programAssignment.pickProgramDescription')}</DialogDescription>
        </DialogHeader>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={t('programAssignment.searchPrograms')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Program List */}
        <div className="flex-1 overflow-y-auto space-y-2 min-h-[150px] max-h-[250px]">
          {programsLoading ? (
            <div className="flex items-center justify-center h-32">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : filteredPrograms.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-32 text-center">
              <Calendar className="h-8 w-8 text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">
                {searchQuery ? t('programAssignment.noResults') : t('programAssignment.noPrograms')}
              </p>
            </div>
          ) : (
            filteredPrograms.map((program) => (
              <Card
                key={program.id}
                className={`cursor-pointer transition-colors ${
                  selectedProgramId === program.id
                    ? 'border-primary bg-primary/5'
                    : 'hover:border-muted-foreground/50'
                }`}
                onClick={() => handleProgramClick(program)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleProgramClick(program);
                  }
                }}
              >
                <CardContent className="p-3 flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium truncate">{program.name}</p>
                      {currentProgramId === program.id && (
                        <span className="text-xs text-muted-foreground">
                          ({t('programAssignment.current')})
                        </span>
                      )}
                    </div>
                    {program.description && (
                      <p className="text-sm text-muted-foreground truncate">{program.description}</p>
                    )}
                    <p className="text-xs text-muted-foreground mt-1">
                      {t('programs.sessionCount', { count: program.session_count })}
                    </p>
                  </div>
                  {selectedProgramId === program.id && (
                    <Check className="h-5 w-5 text-primary shrink-0" />
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* Start Date Picker */}
        {selectedProgramId && (
          <div className="space-y-2 pt-2 border-t">
            <Label htmlFor="start-date" className="text-sm font-medium">
              {t('programAssignment.startDate')}
            </Label>
            <Input
              id="start-date"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="h-11"
            />
            <p className="text-xs text-muted-foreground">
              {t('programAssignment.startDateHint')}
            </p>
          </div>
        )}

        {/* Replace Warning */}
        {showReplaceWarning && (
          <div className="flex items-start gap-3 p-3 bg-orange-50 dark:bg-orange-950/30 rounded-lg border border-orange-200 dark:border-orange-800">
            <AlertTriangle className="h-5 w-5 text-orange-500 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-orange-800 dark:text-orange-200">
                {t('programAssignment.replaceWarningTitle')}
              </p>
              <p className="text-sm text-orange-600 dark:text-orange-300">
                {t('programAssignment.replaceWarningDescription')}
              </p>
            </div>
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={isLoading}>
            {t('actions.cancel')}
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={!selectedProgramId || isLoading}
            className="h-11 min-h-[44px]"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                {t('programAssignment.assigning')}
              </>
            ) : showReplaceWarning ? (
              t('programAssignment.confirmReplace')
            ) : (
              t('programAssignment.assign')
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
