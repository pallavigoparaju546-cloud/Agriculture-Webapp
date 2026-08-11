import { Router, Request, Response, NextFunction } from 'express';
import { historyQuerySchema } from '../validation/schemas';
import { getHistory, getDiagnosisById } from '../db/database';
import { HistoryListResponse, HistoryRecord, SeverityLevel } from '../types';

const router = Router();

/**
 * GET /api/history?page=1&pageSize=10
 * Returns paginated list of diagnosis history records.
 */
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validation = historyQuerySchema.safeParse(req.query);
    if (!validation.success) {
      return res.status(400).json({
        error: 'VALIDATION_ERROR',
        message: 'Invalid query parameters.',
      });
    }

    const { page, pageSize } = validation.data;
    const { records: rows, total } = getHistory(page, pageSize);

    const records: HistoryRecord[] = rows.map((row) => ({
      id: row.id,
      createdAt: row.created_at,
      crop: row.crop,
      probableIssue: row.probable_issue,
      confidence: row.confidence,
      severity: row.severity as SeverityLevel,
      advisorySummary: row.advisory_summary,
      isDemo: row.is_demo,
    }));

    const response: HistoryListResponse = {
      records,
      total,
      page,
      pageSize,
    };

    return res.json(response);
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/history/:id
 * Returns full details for a single history record.
 */
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    // Validate UUID format
    if (!/^[0-9a-f-]{36}$/i.test(id)) {
      return res.status(400).json({
        error: 'VALIDATION_ERROR',
        message: 'Invalid record ID.',
      });
    }

    const row = getDiagnosisById(id);
    if (!row) {
      return res.status(404).json({
        error: 'NOT_FOUND',
        message: 'Diagnosis record not found.',
      });
    }

    const record = {
      id: row.id,
      createdAt: row.created_at,
      crop: row.crop,
      probableIssue: row.probable_issue,
      confidence: row.confidence,
      severity: row.severity as SeverityLevel,
      symptoms: JSON.parse(row.symptoms ?? '[]'),
      possibleCauses: JSON.parse(row.possible_causes ?? '[]'),
      recommendedActions: JSON.parse(row.recommended_actions ?? '[]'),
      prevention: JSON.parse(row.prevention ?? '[]'),
      treatmentGuidance: row.treatment_guidance,
      followUp: JSON.parse(row.follow_up ?? '[]'),
      uncertainty: row.uncertainty,
      weatherLocation: row.weather_location,
      weatherSummary: row.weather_summary,
      advisorySummary: row.advisory_summary,
      isDemo: row.is_demo,
    };

    return res.json(record);
  } catch (err) {
    next(err);
  }
});

export default router;
