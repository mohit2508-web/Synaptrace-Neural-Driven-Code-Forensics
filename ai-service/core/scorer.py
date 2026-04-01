import logging
from typing import Dict
from schemas import Breakdown

logger = logging.getLogger(__name__)

class ScoreAggregator:
    WEIGHTS = {
        'ast': 0.30,
        'stylometry': 0.25,
        'perplexity': 0.30,
        'behavior': 0.15
    }
    
    def __init__(self):
        self.weights = self.WEIGHTS.copy()
        
    def calculate_final_score(self, breakdown: Breakdown) -> float:
        final_score = (
            breakdown.ast * self.weights['ast'] +
            breakdown.stylometry * self.weights['stylometry'] +
            breakdown.perplexity * self.weights['perplexity'] +
            breakdown.behavior * self.weights['behavior']
        )
        
        final_score = self._apply_adjustments(breakdown, final_score)
        
        return min(max(final_score, 0.0), 100.0)
    
    def _apply_adjustments(self, breakdown: Breakdown, base_score: float) -> float:
        variance = self._calculate_variance(breakdown)
        
        if variance < 10:
            adjustment = -5
        elif variance > 30:
            adjustment = 5
        else:
            adjustment = 0
        
        max_component = max(breakdown.ast, breakdown.stylometry, breakdown.perplexity, breakdown.behavior)
        min_component = min(breakdown.ast, breakdown.stylometry, breakdown.perplexity, breakdown.behavior)
        
        if max_component - min_component > 50:
            adjustment += 10
        
        return base_score + adjustment
    
    def _calculate_variance(self, breakdown: Breakdown) -> float:
        values = [breakdown.ast, breakdown.stylometry, breakdown.perplexity, breakdown.behavior]
        mean = sum(values) / len(values)
        variance = sum((x - mean) ** 2 for x in values) / len(values)
        return variance
    
    def get_confidence(self, breakdown: Breakdown) -> float:
        variance = self._calculate_variance(breakdown)
        
        if variance < 100:
            confidence = 0.9
        elif variance < 400:
            confidence = 0.7
        else:
            confidence = 0.5
        
        return confidence
