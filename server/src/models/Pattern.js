import mongoose from 'mongoose';

const patternSchema = new mongoose.Schema({
  language: {
    type: String,
    required: true,
    enum: ['javascript', 'python', 'java', 'cpp', 'typescript']
  },
  type: {
    type: String,
    enum: ['ast', 'stylometry', 'perplexity', 'behavior'],
    required: true
  },
  name: {
    type: String,
    required: true
  },
  signature: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  },
  weight: {
    type: Number,
    default: 1.0,
    min: 0,
    max: 1
  },
  isAIGenerated: {
    type: Boolean,
    default: true
  },
  frequency: {
    type: Number,
    default: 1
  },
  metadata: {
    source: String,
    description: String,
    confidence: Number
  }
}, {
  timestamps: true
});

patternSchema.index({ language: 1, type: 1 });

export default mongoose.model('Pattern', patternSchema);
