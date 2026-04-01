import Analysis from '../models/Analysis.js';
import { emitAnalysisProgress, emitAnalysisComplete, emitAnalysisError } from './socketService.js';
import logger from '../utils/logger.js';

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8001';

export const analyzeCode = async (analysis, io) => {
  const startTime = Date.now();
  const analysisId = analysis.id || analysis._id;
  logger.info(`Starting analysis for: ${analysisId}`);
  
  try {
    await Analysis.updateStatus(analysisId, 'processing', 0);

    emitAnalysisProgress(io, analysisId.toString(), 0, 'processing');

    logger.info(`Calling AI service at: ${AI_SERVICE_URL}/api/analyze`);
    const response = await fetch(`${AI_SERVICE_URL}/api/analyze`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        code: analysis.code,
        language: analysis.language
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      logger.error(`AI service error: ${response.status} - ${errorText}`);
      throw new Error(`AI service returned ${response.status}: ${errorText}`);
    }

    const result = await response.json();
    logger.info(`AI service response received for: ${analysisId}`);

    await Analysis.updateStatus(analysisId, 'completed', 100, result, null, Date.now() - startTime);

    emitAnalysisComplete(io, analysisId.toString(), result);
    logger.info(`Analysis completed: ${analysisId}`);

  } catch (error) {
    const errorMessage = error?.message || String(error) || 'Unknown error';
    logger.error(`Analysis failed: ${analysisId} - ${errorMessage}`);
    
    try {
      await Analysis.updateStatus(analysisId, 'failed', null, null, errorMessage);
    } catch (saveError) {
      logger.error(`Failed to save error state: ${saveError}`);
    }

    emitAnalysisError(io, analysisId.toString(), errorMessage);
  }
};

export const getAnalysisById = async (analysisId) => {
  return await Analysis.findById(analysisId);
};

export const getUserAnalyses = async (userId, page = 1, limit = 10) => {
  const analyses = await Analysis.findByUserId(userId, limit);

  return {
    analyses,
    pagination: {
      page,
      limit,
      total: analyses.length,
      pages: 1
    }
  };
};
