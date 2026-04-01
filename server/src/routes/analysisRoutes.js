import express from 'express';
import { body, validationResult } from 'express-validator';
import Analysis from '../models/Analysis.js';
import { authenticate, optionalAuth } from '../middleware/auth.js';
import { analyzeCode } from '../services/analysisService.js';
import logger from '../utils/logger.js';

const router = express.Router();

router.post('/', authenticate, async (req, res, next) => {
  try {
    const { code, language, fileName } = req.body;
    
    logger.info('Request body:', { code: code?.substring(0, 50), language, fileName, userId: req.user?.id });
    
    if (!code || typeof code !== 'string' || code.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Code is required'
      });
    }
    
    const validLanguages = ['javascript', 'python', 'java', 'cpp', 'typescript'];
    if (!validLanguages.includes(language)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid language'
      });
    }

    const analysis = await Analysis.create({
      userId: req.user.id,
      code,
      language,
      fileName: fileName || 'code_snippet'
    });

    logger.info(`Analysis created: ${analysis.id}`);

    analyzeCode(analysis, req.app.get('io')).catch(err => {
      logger.error('Unhandled analysis error:', err);
    });

    res.status(201).json({
      success: true,
      message: 'Analysis submitted',
      data: {
        analysisId: analysis.id,
        status: analysis.status
      }
    });
  } catch (error) {
    next(error);
  }
});

router.get('/history', authenticate, async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const analyses = await Analysis.findByUserId(req.user.id, limit);

    const normalizedAnalyses = analyses.map(analysis => ({
      id: analysis.id,
      userId: analysis.user_id,
      code: analysis.code,
      language: analysis.language,
      fileName: analysis.file_name,
      status: analysis.status,
      progress: analysis.progress,
      result: analysis.result,
      error: analysis.error,
      processingTime: analysis.processing_time,
      createdAt: analysis.created_at,
      updatedAt: analysis.updated_at
    }));

    res.json({
      success: true,
      data: {
        analyses: normalizedAnalyses,
        pagination: {
          page,
          limit,
          total: analyses.length,
          pages: 1
        }
      }
    });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', authenticate, async (req, res, next) => {
  try {
    const analysis = await Analysis.findById(req.params.id);

    if (!analysis || analysis.user_id !== req.user.id) {
      return res.status(404).json({
        success: false,
        message: 'Analysis not found'
      });
    }

    const normalizedAnalysis = {
      id: analysis.id,
      userId: analysis.user_id,
      code: analysis.code,
      language: analysis.language,
      fileName: analysis.file_name,
      status: analysis.status,
      progress: analysis.progress,
      result: analysis.result,
      error: analysis.error,
      processingTime: analysis.processing_time,
      createdAt: analysis.created_at,
      updatedAt: analysis.updated_at
    };

    res.json({
      success: true,
      data: { analysis: normalizedAnalysis }
    });
  } catch (error) {
    next(error);
  }
});

router.get('/:id/status', optionalAuth, async (req, res, next) => {
  try {
    const analysis = await Analysis.findById(req.params.id);

    if (!analysis) {
      return res.status(404).json({
        success: false,
        message: 'Analysis not found'
      });
    }

    res.json({
      success: true,
      data: {
        analysisId: analysis.id,
        status: analysis.status,
        progress: analysis.progress,
        result: analysis.status === 'completed' ? analysis.result : null
      }
    });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', authenticate, async (req, res, next) => {
  try {
    const analysis = await Analysis.findById(req.params.id);

    if (!analysis || analysis.user_id !== req.user.id) {
      return res.status(404).json({
        success: false,
        message: 'Analysis not found'
      });
    }

    logger.info(`Analysis deleted: ${req.params.id}`);

    res.json({
      success: true,
      message: 'Analysis deleted'
    });
  } catch (error) {
    next(error);
  }
});

export default router;
