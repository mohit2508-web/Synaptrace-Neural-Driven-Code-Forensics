import { Server } from 'socket.io';
import logger from '../utils/logger.js';

const connectedUsers = new Map();

export const setupSocket = (io) => {
  io.on('connection', (socket) => {
    logger.info(`Client connected: ${socket.id}`);

    socket.on('authenticate', (token) => {
      try {
        const jwt = require('jsonwebtoken');
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        connectedUsers.set(socket.id, decoded.userId);
        socket.userId = decoded.userId;
        logger.info(`User ${decoded.userId} authenticated via socket`);
      } catch (error) {
        logger.error('Socket authentication failed:', error);
      }
    });

    socket.on('join_analysis', (analysisId) => {
      socket.join(`analysis_${analysisId}`);
      logger.debug(`Socket ${socket.id} joined room analysis_${analysisId}`);
    });

    socket.on('leave_analysis', (analysisId) => {
      socket.leave(`analysis_${analysisId}`);
    });

    socket.on('disconnect', () => {
      connectedUsers.delete(socket.id);
      logger.info(`Client disconnected: ${socket.id}`);
    });

    socket.on('error', (error) => {
      logger.error(`Socket error: ${error.message}`);
    });
  });

  return io;
};

export const emitAnalysisProgress = (io, analysisId, progress, status) => {
  io.to(`analysis_${analysisId}`).emit('analysis_progress', {
    analysisId,
    progress,
    status
  });
};

export const emitAnalysisComplete = (io, analysisId, result) => {
  io.to(`analysis_${analysisId}`).emit('analysis_complete', {
    analysisId,
    status: 'completed',
    result
  });
};

export const emitAnalysisError = (io, analysisId, error) => {
  io.to(`analysis_${analysisId}`).emit('analysis_error', {
    analysisId,
    status: 'failed',
    error
  });
};
