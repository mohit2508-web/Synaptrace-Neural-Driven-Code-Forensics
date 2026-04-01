import logging
import re
from typing import Dict, List
from dataclasses import dataclass
import random

logger = logging.getLogger(__name__)

@dataclass
class StylometryResult:
    variable_randomness: float
    naming_consistency: float
    comment_density: float
    nesting_score: float
    overall_score: float
    patterns: Dict

class StylometryAnalyzer:
    HUMAN_VARIABLE_PATTERNS = [
        r'^[a-z][a-z0-9]*$',
        r'^[A-Z][a-zA-Z0-9]*$',
        r'^[a-z]+_[a-z]+$',
        r'^[a-z]+[A-Z][a-z]+$',
    ]
    
    AI_VARIABLE_PATTERNS = [
        r'^temp\d*$',
        r'^data\d*$',
        r'^item\d*$',
        r'^result\d*$',
        r'^value\d*$',
        r'^val\d*$',
        r'^str\d*$',
        r'^num\d*$',
    ]
    
    def __init__(self, language: str):
        self.language = language.lower()
        
    def analyze(self, code: str) -> StylometryResult:
        logger.info(f"Running stylometry analysis for {self.language}")
        
        variables = self._extract_variables(code)
        comments = self._extract_comments(code)
        nesting = self._analyze_nesting(code)
        naming_patterns = self._analyze_naming_patterns(variables)
        
        variable_randomness = self._calculate_randomness(variables)
        naming_consistency = self._calculate_naming_consistency(variables)
        comment_density = self._calculate_comment_density(code, comments)
        nesting_score = self._calculate_nesting_score(nesting)
        
        ai_probability = self._calculate_ai_probability(
            variable_randomness, naming_consistency, comment_density, nesting_score
        )
        
        return StylometryResult(
            variable_randomness=variable_randomness,
            naming_consistency=naming_consistency,
            comment_density=comment_density,
            nesting_score=nesting_score,
            overall_score=ai_probability,
            patterns={
                'total_variables': len(variables),
                'ai_style_variables': sum(1 for v in variables if self._is_ai_style(v)),
                'human_style_variables': sum(1 for v in variables if not self._is_ai_style(v)),
                'comment_ratio': len(comments) / max(len(code.split('\n')), 1),
                'max_nesting_depth': nesting.get('max_depth', 0)
            }
        )
    
    def _extract_variables(self, code: str) -> List[str]:
        patterns = {
            'python': [
                r'\b([a-zA-Z_][a-zA-Z0-9_]*)\s*=',
                r'def\s+\w+\s*\(([^)]*)\)',
                r'for\s+(\w+)\s+in',
            ],
            'javascript': [
                r'(?:const|let|var)\s+([a-zA-Z_][a-zA-Z0-9_]*)',
                r'function\s+(\w+)\s*\(',
                r'=>\s*([a-zA-Z_][a-zA-Z0-9_]*)',
            ],
            'java': [
                r'(?:private|public|protected)\s+\w+\s+([a-zA-Z_][a-zA-Z0-9_]*)',
                r'void\s+(\w+)\s*\(',
                r'for\s*\(\w+\s+(\w+)',
            ],
            'cpp': [
                r'\b(int|float|double|char|string|bool)\s+([a-zA-Z_][a-zA-Z0-9_]*)',
                r'void\s+(\w+)\s*\(',
            ]
        }
        
        lang_patterns = patterns.get(self.language, patterns['javascript'])
        variables = []
        
        for pattern in lang_patterns:
            matches = re.findall(pattern, code)
            for match in matches:
                if isinstance(match, str):
                    variables.append(match)
                else:
                    variables.append(match[0] if match else '')
        
        return [v for v in variables if v and len(v) > 1 and v not in ['if', 'else', 'for', 'while', 'return', 'def', 'class', 'True', 'False', 'None', 'null', 'undefined', 'new', 'this', 'self']]
    
    def _extract_comments(self, code: str) -> List[str]:
        comments = []
        
        single_line = {
            'python': r'#\s*(.+)',
            'javascript': r'//\s*(.+)',
            'java': r'//\s*(.+)',
            'cpp': r'//\s*(.+)',
            'typescript': r'//\s*(.+)',
        }
        
        lang = single_line.get(self.language, single_line['javascript'])
        comments.extend(re.findall(lang, code))
        
        if self.language in ['javascript', 'java', 'cpp', 'typescript']:
            multi = re.findall(r'/\*(.+?)\*/', code, re.DOTALL)
            comments.extend(multi)
        
        return comments
    
    def _analyze_nesting(self, code: str) -> Dict:
        lines = code.split('\n')
        max_depth = 0
        depth_counts = {}
        current_depth = 0
        
        indent_pattern = re.compile(r'^(\s*)')
        indent_size = 4
        
        for i, line in enumerate(lines):
            stripped = line.strip()
            if not stripped:
                continue
            
            indent_match = indent_pattern.match(line)
            if indent_match:
                indent = len(indent_match.group(1))
                current_depth = indent // indent_size
            
            max_depth = max(max_depth, current_depth)
            depth_counts[current_depth] = depth_counts.get(current_depth, 0) + 1
        
        depth_counts[max_depth] = depth_counts.get(max_depth, 0) + 1
        
        return {
            'max_depth': max_depth,
            'depth_distribution': depth_counts
        }
    
    def _analyze_naming_patterns(self, variables: List[str]) -> Dict:
        patterns = {
            'camelCase': 0,
            'snake_case': 0,
            'PascalCase': 0,
            'lowercase': 0,
            'UPPERCASE': 0,
            'Hungarian': 0,
            'random': 0
        }
        
        for var in variables:
            if re.match(r'^[a-z][a-z0-9]*([A-Z][a-z0-9]*)*$', var):
                patterns['camelCase'] += 1
            elif re.match(r'^[a-z]+(_[a-z]+)*$', var):
                patterns['snake_case'] += 1
            elif re.match(r'^[A-Z][a-zA-Z0-9]*$', var):
                patterns['PascalCase'] += 1
            elif re.match(r'^[a-z]+$', var):
                patterns['lowercase'] += 1
            elif re.match(r'^[A-Z]+(_[A-Z]+)*$', var):
                patterns['UPPERCASE'] += 1
            else:
                patterns['random'] += 1
        
        return patterns
    
    def _calculate_randomness(self, variables: List[str]) -> float:
        if not variables:
            return 0.5
        
        ai_style_count = sum(1 for v in variables if self._is_ai_style(v))
        
        return ai_style_count / len(variables)
    
    def _is_ai_style(self, variable: str) -> bool:
        ai_patterns = [
            r'^temp\d*$',
            r'^data\d*$',
            r'^item\d*$',
            r'^result\d*$',
            r'^value\d*$',
            r'^str\d*$',
            r'^num\d*$',
            r'^x\d*$',
            r'^i\d*$',
        ]
        
        return any(re.match(p, variable.lower()) for p in ai_patterns)
    
    def _calculate_naming_consistency(self, variables: List[str]) -> float:
        if len(variables) < 2:
            return 1.0
        
        naming_patterns = self._analyze_naming_patterns(variables)
        
        total = sum(naming_patterns.values())
        if total == 0:
            return 1.0
        
        max_pattern = max(naming_patterns.values())
        
        consistency = max_pattern / total
        
        return consistency
    
    def _calculate_comment_density(self, code: str, comments: List[str]) -> float:
        code_lines = len([l for l in code.split('\n') if l.strip()])
        
        if code_lines == 0:
            return 0.0
        
        comment_lines = len(comments)
        
        density = comment_lines / code_lines
        
        if density < 0.05:
            return 0.2
        elif density < 0.1:
            return 0.4
        elif density < 0.2:
            return 0.6
        elif density < 0.4:
            return 0.8
        else:
            return 1.0
    
    def _calculate_nesting_score(self, nesting: Dict) -> float:
        max_depth = nesting.get('max_depth', 0)
        
        if max_depth <= 2:
            return 0.3
        elif max_depth <= 4:
            return 0.5
        elif max_depth <= 6:
            return 0.7
        else:
            return 0.9
    
    def _calculate_ai_probability(
        self, 
        variable_randomness: float,
        naming_consistency: float,
        comment_density: float,
        nesting_score: float
    ) -> float:
        weights = {
            'randomness': 0.20,
            'consistency': 0.25,
            'comments': 0.30,
            'nesting': 0.25
        }
        
        ai_score = (
            variable_randomness * weights['randomness'] +
            naming_consistency * weights['consistency'] +
            (1 - comment_density) * weights['comments'] +
            nesting_score * weights['nesting']
        )
        
        if naming_consistency > 0.85 and comment_density < 0.3:
            ai_score = min(ai_score + 0.15, 1.0)
        
        if nesting_score > 0.5 and comment_density < 0.2:
            ai_score = min(ai_score + 0.10, 1.0)
        
        return min(max(ai_score, 0.0), 1.0)
