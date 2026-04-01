import logging
import math
import re
from typing import List, Dict
from dataclasses import dataclass
import random

logger = logging.getLogger(__name__)

@dataclass
class PerplexityResult:
    avg_perplexity: float
    token_count: int
    smoothness_score: float
    irregularity_count: int
    ai_probability: float

class PerplexityEngine:
    AI_TOKEN_PROBABILITIES = {
        'python': {
            'keywords': 0.95,
            'identifiers': 0.70,
            'operators': 0.98,
            'literals': 0.90
        },
        'javascript': {
            'keywords': 0.95,
            'identifiers': 0.75,
            'operators': 0.98,
            'literals': 0.88
        },
        'java': {
            'keywords': 0.96,
            'identifiers': 0.72,
            'operators': 0.98,
            'literals': 0.90
        },
        'cpp': {
            'keywords': 0.97,
            'identifiers': 0.70,
            'operators': 0.99,
            'literals': 0.92
        },
        'typescript': {
            'keywords': 0.95,
            'identifiers': 0.78,
            'operators': 0.98,
            'literals': 0.88
        }
    }
    
    COMMON_HUMAN_PATTERNS = [
        r'\bTODO\b',
        r'\bFIXME\b',
        r'\bHACK\b',
        r'\bXXX\b',
        r'temp',
        r'WIP',
        r'maybe',
        r'probably',
        r'sometimes',
        r'not sure',
    ]
    
    IRREGULAR_PATTERNS = [
        r'\.{2,}',  # Multiple dots
        r'\s{3,}',  # Multiple spaces
        r'\(\s+\)', # Empty parens with space
        r'{\s*}',   # Empty braces
        r'\[\s*\]', # Empty brackets
    ]
    
    def __init__(self):
        self.model = None
        self.tokenizer = None
        
    def analyze(self, code: str) -> PerplexityResult:
        logger.info("Running perplexity analysis")
        
        tokens = self._tokenize(code)
        token_count = len(tokens)
        
        token_log_probs = self._calculate_token_log_probs(tokens)
        
        avg_perplexity = self._calculate_perplexity(token_log_probs)
        
        smoothness = self._calculate_smoothness(code, tokens)
        
        irregularity_count = self._count_irregularities(code)
        
        ai_probability = self._calculate_ai_probability(
            avg_perplexity, smoothness, irregularity_count, token_count
        )
        
        return PerplexityResult(
            avg_perplexity=avg_perplexity,
            token_count=token_count,
            smoothness_score=smoothness,
            irregularity_count=irregularity_count,
            ai_probability=ai_probability
        )
    
    def _tokenize(self, code: str) -> List[Dict]:
        tokens = []
        
        patterns = [
            (r'\b(if|else|elif|for|while|return|def|class|import|from|export|const|let|var|function|async|await|try|except|catch|finally|with|as|switch|case|break|continue|new|this|public|private|protected|static|void|int|float|double|char|bool|string)\b', 'keyword'),
            (r'\b(True|False|None|null|undefined|NaN|Infinity)\b', 'literal'),
            (r'\b\d+\.?\d*\b', 'number'),
            (r'"[^"]*"|\'[^\']*\'|`[^`]*`', 'string'),
            (r'[+\-*/%=<>!&|^~?:]+', 'operator'),
            (r'[(){}[\]]', 'bracket'),
            (r';|,', 'punctuation'),
            (r'#[^\n]*', 'comment'),
            (r'//[^\n]*', 'comment'),
            (r'/\*[\s\S]*?\*/', 'comment'),
            (r'\b[a-zA-Z_][a-zA-Z0-9_]*\b', 'identifier'),
            (r'\s+', 'whitespace'),
        ]
        
        pos = 0
        while pos < len(code):
            matched = False
            for pattern, token_type in patterns:
                match = re.match(pattern, code[pos:])
                if match:
                    token_text = match.group(0)
                    if token_type != 'whitespace':
                        tokens.append({
                            'text': token_text,
                            'type': token_type,
                            'position': pos
                        })
                    pos += len(token_text)
                    matched = True
                    break
            
            if not matched:
                tokens.append({
                    'text': code[pos],
                    'type': 'unknown',
                    'position': pos
                })
                pos += 1
        
        return tokens
    
    def _calculate_token_log_probs(self, tokens: List[Dict]) -> List[float]:
        log_probs = []
        
        for i, token in enumerate(tokens):
            token_type = token['type']
            text = token['text']
            
            base_prob = 0.5
            
            if token_type == 'keyword':
                base_prob = 0.95
            elif token_type == 'operator':
                base_prob = 0.98
            elif token_type == 'literal':
                base_prob = 0.85
            elif token_type == 'string':
                base_prob = 0.80
            elif token_type == 'number':
                base_prob = 0.90
            elif token_type == 'identifier':
                base_prob = self._calculate_identifier_prob(text, tokens, i)
            elif token_type == 'comment':
                base_prob = 0.60
            elif token_type == 'bracket':
                base_prob = 0.95
            
            if base_prob > 0 and base_prob < 1:
                log_prob = math.log(base_prob)
            else:
                log_prob = -0.1
            
            log_probs.append(log_prob)
        
        return log_probs
    
    def _calculate_identifier_prob(self, identifier: str, tokens: List[Dict], position: int) -> float:
        if identifier in ['if', 'else', 'for', 'while', 'return', 'True', 'False', 'None']:
            return 0.98
        
        if re.match(r'^temp\d*$', identifier) or re.match(r'^data\d*$', identifier):
            return 0.90
        
        if position > 0 and position < len(tokens) - 1:
            prev_token = tokens[position - 1]
            next_token = tokens[position + 1]
            
            if prev_token['text'] in ['const', 'let', 'var', 'def', 'function'] or \
               next_token['text'] in ['=', '(', ',']:
                return 0.85
        
        common_words = ['index', 'count', 'length', 'size', 'name', 'value', 'data', 'result', 'item', 'key', 'list', 'array']
        if identifier.lower() in common_words:
            return 0.88
        
        return 0.60
    
    def _calculate_perplexity(self, log_probs: List[float]) -> float:
        if not log_probs:
            return 1.0
        
        n = len(log_probs)
        avg_log_prob = sum(log_probs) / n
        
        perplexity = math.exp(-avg_log_prob)
        
        return min(max(perplexity, 0.1), 100.0)
    
    def _calculate_smoothness(self, code: str, tokens: List[Dict]) -> float:
        smoothness_score = 0.5
        
        consecutive_similar = 0
        max_consecutive = 0
        
        for i in range(1, len(tokens)):
            if tokens[i]['type'] == tokens[i-1]['type']:
                consecutive_similar += 1
                max_consecutive = max(max_consecutive, consecutive_similar)
            else:
                consecutive_similar = 0
        
        if max_consecutive > len(tokens) * 0.5:
            smoothness_score += 0.2
        
        token_diversity = len(set(t['text'] for t in tokens)) / max(len(tokens), 1)
        if token_diversity > 0.7:
            smoothness_score += 0.15
        
        code_length = len(code)
        if 50 < code_length < 500:
            smoothness_score += 0.1
        
        return min(max(smoothness_score, 0.0), 1.0)
    
    def _count_irregularities(self, code: str) -> int:
        count = 0
        
        for pattern in self.IRREGULAR_PATTERNS:
            matches = re.findall(pattern, code)
            count += len(matches)
        
        lines = code.split('\n')
        for line in lines:
            if len(line) > 120:
                count += 1
        
        if re.search(r'[^ \t]\n{3,}', code):
            count += 1
        
        human_indicators = sum(1 for p in self.COMMON_HUMAN_PATTERNS if re.search(p, code, re.I))
        count -= human_indicators
        
        return max(count, 0)
    
    def _calculate_ai_probability(
        self,
        avg_perplexity: float,
        smoothness: float,
        irregularity_count: int,
        token_count: int
    ) -> float:
        perplexity_score = 1.0 / (1.0 + math.log(avg_perplexity + 1))
        
        if avg_perplexity < 1.5:
            perplexity_score = min(perplexity_score + 0.3, 1.0)
        elif avg_perplexity < 2.0:
            perplexity_score = min(perplexity_score + 0.15, 1.0)
        
        irregularity_score = min(irregularity_count / max(token_count, 1) * 10, 1.0)
        
        if irregularity_score < 0.1 and smoothness > 0.5:
            irregularity_score = 0.0
        
        ai_probability = (
            perplexity_score * 0.5 +
            smoothness * 0.35 +
            (1 - irregularity_score) * 0.15
        )
        
        return min(max(ai_probability, 0.0), 1.0)
