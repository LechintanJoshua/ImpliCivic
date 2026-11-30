import { useCallback, useState } from 'react';
import {
  ApiError,
  exportIncidentsCsv,
  updateIncidentStatus,
} from '../api';
import type { Incident, UpdateIncidentStatusRequest } from '../types';
import { useIncidents } from './useIncidents';

export function useAdminIncidents() {
  const incidentsState = useIncidents();
  const { status, category, refetch } = incidentsState;

  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const moderateIncident = useCallback(
    async (
      id: number,
      payload: UpdateIncidentStatusRequest,
    ): Promise<Incident | null> => {
      setUpdatingId(id);
      setActionError(null);

      try {
        const updated = await updateIncidentStatus(id, payload);
        refetch();
        return updated;
      } catch (err: unknown) {
        if (err instanceof ApiError) {
          setActionError(err.message);
        } else {
          setActionError('Nu s-a putut actualiza statusul sesizării.');
        }
        return null;
      } finally {
        setUpdatingId(null);
      }
    },
    [refetch],
  );

  const exportCsv = useCallback(async (): Promise<void> => {
    setIsExporting(true);
    setActionError(null);

    try {
      await exportIncidentsCsv({ status, category });
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        setActionError(err.message);
      } else {
        setActionError('Nu s-a putut descărca fișierul CSV.');
      }
    } finally {
      setIsExporting(false);
    }
  }, [status, category]);

  return {
    ...incidentsState,
    updatingId,
    actionError,
    isExporting,
    moderateIncident,
    exportCsv,
  };
}
