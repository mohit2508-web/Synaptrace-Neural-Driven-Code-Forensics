import logging
import re
from typing import Dict, List, Optional
from dataclasses import dataclass

logger = logging.getLogger(__name__)

@dataclass
class ASTAnalysisResult:
    depth: int
    node_count: int
    avg_branching: float
    patterns_found: List[str]
    ai_signature_match: float

class ASTAnalyzer:
    LANGUAGE_PARSERS = {
        'python': 'python',
        'javascript': 'javascript',
        'typescript': 'javascript',
        'java': 'java',
        'cpp': 'cpp'
    }
    
    AI_PATTERNS = {
        'python': [
            r'Certainly!',
            r'Here\'s the',
            r'Below is',
            r'Here is an example',
            r'as an AI language model',
            r'Here\'s a comprehensive',
            r'Certainly! Here\'s',
            r'Regarding your question about',
            r'The following code demonstrates',
            r'Please note that as an AI',
            r'!pip install',
            r'!python',
            r'# This code is provided',
            r'# Feel free to modify',
            r'# Import necessary libraries',
        ],
        'javascript': [
            r'Certainly!',
            r'Here\'s the',
            r'Below is an example',
            r'as an AI language model',
            r'Here\'s a comprehensive',
            r'Certainly! Here\'s the',
            r'Regarding your request',
            r'Please note that as an AI',
            r'// This code is provided',
            r'// Feel free to modify',
            r'// Import necessary',
            r'// Initialize the data',
            r'export default function \w+Component',
            r'return \(',
            r'const \w+ = \(\) =>',
            r'use strict',
        ],
        'java': [
            r'Certainly!',
            r'Here\'s the',
            r'Below is an example',
            r'as an AI language model',
            r'public static void main\(String\[\] args\)',
            r'System\.out\.println\("',
            r'// This code is provided',
            r'// Feel free to modify',
        ],
        'cpp': [
            r'Certainly!',
            r'Here\'s the',
            r'Below is an example',
            r'#include <iostream>',
            r'using namespace std;',
            r'int main\(\)',
            r'// This code is provided',
            r'// Feel free to modify',
        ]
    }
    
    def __init__(self, language: str):
        self.language = language.lower()
        self.parser = self.LANGUAGE_PARSERS.get(self.language, 'javascript')
        
    def analyze(self, code: str) -> ASTAnalysisResult:
        logger.info(f"Running AST analysis for {self.language}")
        
        lines = code.split('\n')
        
        depth = self._calculate_depth(code)
        node_count = self._estimate_node_count(code)
        avg_branching = self._calculate_branching(code)
        patterns = self._find_patterns(code)
        ai_match = self._calculate_ai_signature(patterns, code)
        
        return ASTAnalysisResult(
            depth=depth,
            node_count=node_count,
            avg_branching=avg_branching,
            patterns_found=patterns,
            ai_signature_match=ai_match
        )
    
    def _calculate_depth(self, code: str) -> int:
        max_depth = 0
        current_depth = 0
        
        indent_pattern = re.compile(r'^(\s*)')
        
        for line in code.split('\n'):
            stripped = line.lstrip()
            if not stripped or stripped.startswith('#') or stripped.startswith('//'):
                continue
            
            match = indent_pattern.match(line)
            if match:
                indent = len(match.group(1))
                if indent > 0:
                    current_depth = indent // 4 + 1
                    max_depth = max(max_depth, current_depth)
        
        depth_keywords = ['if', 'else', 'for', 'while', 'def', 'class', 'try', 'except', 'function', 'async']
        for line in code.split('\n'):
            stripped = line.strip()
            if any(stripped.startswith(kw) for kw in depth_keywords):
                max_depth += 1
        
        return min(max_depth, 20)
    
    def _estimate_node_count(self, code: str) -> int:
        lines = [l.strip() for l in code.split('\n') if l.strip()]
        
        operators = len(re.findall(r'[+\-*/%=<>!&|^~:]', code))
        keywords = len(re.findall(r'\b(if|else|for|while|return|def|class|function|const|let|var|import|export)\b', code))
        brackets = code.count('(') + code.count(')') + code.count('{') + code.count('}')
        
        estimate = len(lines) + operators // 2 + keywords + brackets // 4
        
        return max(estimate, 1)
    
    def _calculate_branching(self, code: str) -> float:
        branches = ['if', 'else if', 'elif', 'for', 'while', 'case', '&&', '||', '?', ':']
        
        branch_count = 0
        for line in code.split('\n'):
            stripped = line.strip()
            if any(stripped.startswith(b) for b in ['if', 'for', 'while', 'case', 'elif']):
                branch_count += 1
        
        branch_count += code.count('&&')
        branch_count += code.count('||')
        branch_count += code.count('?')
        
        total_lines = len([l for l in code.split('\n') if l.strip()])
        
        return branch_count / max(total_lines, 1)
    
    def _find_patterns(self, code: str) -> List[str]:
        patterns_found = []
        lang_patterns = self.AI_PATTERNS.get(self.language, self.AI_PATTERNS['javascript'])
        
        for pattern in lang_patterns:
            if re.search(pattern, code, re.IGNORECASE):
                patterns_found.append(pattern)
        
        return patterns_found
    
    def _calculate_ai_signature(self, patterns: List[str], code: str) -> float:
        lang_patterns = self.AI_PATTERNS.get(self.language, self.AI_PATTERNS['javascript'])
        
        pattern_score = 0.0
        
        ai_indicators = 0
        for pattern in patterns:
            if re.search(pattern, code, re.IGNORECASE):
                ai_indicators += 1
        
        if lang_patterns:
            pattern_score = ai_indicators / len(lang_patterns)
        
        explanatory_comments = len(re.findall(r'(Certainly|Here\'s|Below is|This code|Feel free to modify)', code, re.IGNORECASE))
        if explanatory_comments > 0:
            pattern_score = min(pattern_score + (explanatory_comments * 0.15), 1.0)
        
        excessive_boilerplate = self._check_excessive_boilerplate(code)
        if excessive_boilerplate:
            pattern_score = min(pattern_score + 0.20, 1.0)
        
        perfect_uniformity = self._check_perfect_uniformity(code)
        if perfect_uniformity > 0.7:
            pattern_score = min(pattern_score + 0.15, 1.0)
        
        return min(pattern_score, 1.0)
    
    def _check_perfect_formatting(self, code: str) -> bool:
        lines = code.split('\n')
        if len(lines) < 3:
            return False
        
        indents = []
        for line in lines:
            stripped = line.lstrip()
            if stripped and not stripped.startswith('#') and not stripped.startswith('//'):
                indent = len(line) - len(line.lstrip())
                indents.append(indent)
        
        if not indents:
            return False
        
        unique_indents = len(set(indents))
        return unique_indents > 2 and unique_indents < len(indents)
    
    def _check_excessive_boilerplate(self, code: str) -> bool:
        lines = [l.strip() for l in code.split('\n') if l.strip() and not l.strip().startswith('//') and not l.strip().startswith('#')]
        if len(lines) < 5:
            return False
        
        comment_lines = len(re.findall(r'^\s*(//|#|/\*)', code, re.MULTILINE))
        comment_ratio = comment_lines / len(lines) if lines else 0
        
        empty_lines = code.count('\n') - len([l for l in code.split('\n') if l.strip()])
        empty_ratio = empty_lines / max(code.count('\n'), 1)
        
        return comment_ratio > 0.3 or empty_ratio > 0.4
    
    def _check_perfect_uniformity(self, code: str) -> float:
        lines = [l.strip() for l in code.split('\n') if l.strip() and not l.strip().startswith('//') and not l.strip().startswith('#')]
        if len(lines) < 3:
            return 0.0
        
        indents = [len(l) - len(l.lstrip()) for l in lines]
        if not indents:
            return 0.0
        
        indent_variance = sum((i - sum(indents)/len(indents))**2 for i in indents) / len(indents)
        
        line_length_variance = sum((len(l) - sum(len(x) for x in lines)/len(lines))**2 for l in lines) / len(lines)
        
        if indent_variance < 1 and line_length_variance < 10:
            return 0.9
        elif indent_variance < 5 and line_length_variance < 50:
            return 0.5
        return 0.1
