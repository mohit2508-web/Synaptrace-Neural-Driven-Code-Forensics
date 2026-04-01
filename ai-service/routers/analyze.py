from fastapi import APIRouter, HTTPException, BackgroundTasks
from fastapi.responses import JSONResponse
import uuid
import logging
from concurrent.futures import ThreadPoolExecutor

from schemas import (
    AnalysisRequest, 
    AnalysisResult, 
    Breakdown, 
    Details,
    ASTDetails,
    StylometryDetails,
    PerplexityDetails,
    BehaviorDetails
)
from core.ast_engine import ASTAnalyzer
from core.stylometry import StylometryAnalyzer
from core.perplexity import PerplexityEngine
from core.scorer import ScoreAggregator
from core.gpt_analyzer import GPTCodeAnalyzer

logger = logging.getLogger(__name__)
router = APIRouter()

executor = ThreadPoolExecutor(max_workers=4)

analysis_cache = {}

def apply_ai_boost(breakdown: Breakdown, code: str, language: str) -> Breakdown:
    import re
    
    ai_indicators = 0
    human_indicators = 0
    
    lines = code.split('\n')
    code_lines = [l for l in lines if l.strip() and not l.strip().startswith('//') and not l.strip().startswith('#')]
    total_lines = len([l for l in lines if l.strip()])
    
    if len(code_lines) > 0:
        line_lengths = [len(l) for l in code_lines]
        avg_length = sum(line_lengths) / len(line_lengths)
        length_variance = sum((l - avg_length) ** 2 for l in line_lengths) / len(line_lengths)
        if length_variance < 80:
            ai_indicators += 2
        elif length_variance > 200:
            human_indicators += 1
    
    indentations = []
    for line in code_lines:
        stripped = line.lstrip()
        if stripped:
            indent = len(line) - len(stripped)
            indentations.append(indent)
    
    if indentations:
        unique_indents = len(set(indentations))
        if unique_indents < 5 and len(indentations) > 10:
            ai_indicators += 1
        elif unique_indents > 8:
            human_indicators += 1
    
    has_explanation_comments = bool(re.search(r'(Certainly|This code|Feel free|Here\'s|Below is|This example|Comprehensive)', code, re.IGNORECASE))
    if has_explanation_comments:
        ai_indicators += 3
    
    has_todo_fixme = bool(re.search(r'\b(TODO|FIXME|HACK|XXX)\b', code, re.IGNORECASE))
    if has_todo_fixme:
        human_indicators += 2
    elif len(code_lines) > 15:
        ai_indicators += 1
    
    has_wip_temp = bool(re.search(r'\b(WIP|temp\d+|placeholder)\b', code, re.IGNORECASE))
    if has_wip_temp:
        human_indicators += 1
    
    comment_count = len(re.findall(r'(//|#|/\*)', code))
    comment_ratio = comment_count / max(total_lines, 1)
    if comment_ratio < 0.05 and len(code_lines) > 15:
        ai_indicators += 2
    elif comment_ratio > 0.2:
        human_indicators += 1
    
    has_multiple_functions = len(re.findall(r'(function\s+\w+|def\s+\w+|const\s+\w+\s*=)', code))
    if has_multiple_functions >= 3:
        ai_indicators += 1
    
    if re.search(r'Scanner|System\.out|Scanner\s+sc', code):
        ai_indicators += 1
    
    has_numbers_in_variables = bool(re.search(r'\w+\d+\s*=', code))
    if has_numbers_in_variables:
        ai_indicators += 1
    
    if len(code_lines) > 5 and len(code_lines) < 50:
        ai_indicators += 1
    
    net_indicators = ai_indicators - human_indicators
    
    if net_indicators >= 5:
        boost = 20
    elif net_indicators >= 3:
        boost = 12
    elif net_indicators >= 2:
        boost = 8
    elif net_indicators <= -2:
        boost = -10
    elif net_indicators == -1:
        boost = -5
    else:
        boost = 0
    
    return Breakdown(
        ast=min(max(breakdown.ast + boost * 0.3, 0), 100),
        stylometry=min(max(breakdown.stylometry + boost * 0.3, 0), 100),
        perplexity=min(max(breakdown.perplexity + boost * 0.4, 0), 100),
        behavior=breakdown.behavior
    )

@router.post("/analyze")
async def analyze_code(request: AnalysisRequest) -> AnalysisResult:
    try:
        logger.info(f"Starting analysis for {request.language}")
        
        ast_analyzer = ASTAnalyzer(request.language)
        stylometry_analyzer = StylometryAnalyzer(request.language)
        perplexity_engine = PerplexityEngine()
        gpt_analyzer = GPTCodeAnalyzer()
        scorer = ScoreAggregator()
        
        import concurrent.futures
        
        with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
            ast_future = pool.submit(ast_analyzer.analyze, request.code)
            style_future = pool.submit(stylometry_analyzer.analyze, request.code)
            perp_future = pool.submit(perplexity_engine.analyze, request.code)
            gpt_future = pool.submit(gpt_analyzer.analyze_code, request.code, request.language)
            beh_future = pool.submit(lambda: BehaviorDetails(
                input_method="paste",
                timing_score=0.5,
                keystroke_pattern=0.5
            ))
            
            ast_result = ast_future.result()
            style_result = style_future.result()
            perp_result = perp_future.result()
            gpt_result = gpt_future.result()
            behavior_result = beh_future.result()
        
        ast_details = ASTDetails(
            depth=ast_result.depth,
            node_count=ast_result.node_count,
            avg_branching=ast_result.avg_branching,
            patterns_found=ast_result.patterns_found,
            ai_signature_match=ast_result.ai_signature_match
        )
        
        stylometry_details = StylometryDetails(
            variable_randomness=style_result.variable_randomness,
            naming_consistency=style_result.naming_consistency,
            comment_density=style_result.comment_density,
            nesting_score=style_result.nesting_score,
            patterns=style_result.patterns
        )
        
        perplexity_details = PerplexityDetails(
            avg_perplexity=perp_result.avg_perplexity,
            token_count=perp_result.token_count,
            smoothness_score=perp_result.smoothness_score,
            irregularity_count=perp_result.irregularity_count
        )
        
        details = Details(
            ast_details=ast_details,
            stylometry_details=stylometry_details,
            perplexity_details=perplexity_details,
            behavior_details=behavior_result
        )
        
        breakdown = Breakdown(
            ast=ast_result.ai_signature_match * 100 if ast_result else 50,
            stylometry=style_result.overall_score * 100 if style_result else 50,
            perplexity=perp_result.ai_probability * 100 if perp_result else 50,
            behavior=behavior_result.timing_score * 100 if behavior_result else 50
        )
        
        breakdown = apply_ai_boost(breakdown, request.code, request.language)
        logger.info(f"After boost - ast:{breakdown.ast}, stylometry:{breakdown.stylometry}, perplexity:{breakdown.perplexity}")
        
        if gpt_result and gpt_result.get('ai_probability') is not None:
            gpt_weight = 0.4
            heuristic_weight = 0.6
            
            breakdown = Breakdown(
                ast=breakdown.ast * heuristic_weight + gpt_result['ai_probability'] * 100 * gpt_weight,
                stylometry=breakdown.stylometry * heuristic_weight + gpt_result['ai_probability'] * 100 * gpt_weight,
                perplexity=breakdown.perplexity * heuristic_weight + gpt_result['ai_probability'] * 100 * gpt_weight,
                behavior=breakdown.behavior
            )
            logger.info(f"GPT-3.5 analysis integrated: {gpt_result['ai_probability']*100:.1f}% AI probability")
        
        final_score = scorer.calculate_final_score(breakdown)
        label = determine_label(final_score)
        recommendations = generate_recommendations(breakdown, details, final_score)
        
        logger.info(f"Analysis complete. Score: {final_score}, Label: {label}")
        
        return AnalysisResult(
            score=round(final_score, 2),
            label=label,
            breakdown=breakdown,
            details=details,
            recommendations=recommendations
        )
        
    except Exception as e:
        logger.error(f"Analysis error: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

def determine_label(score: float) -> str:
    if score < 25:
        return "Likely Human Written"
    elif score < 40:
        return "Probably Human Written"
    elif score < 55:
        return "Possibly AI Assisted"
    elif score < 70:
        return "Likely AI Generated"
    else:
        return "Definitively AI Generated"

def generate_recommendations(breakdown: Breakdown, details: Details, final_score: float) -> list:
    recommendations = []
    
    avg_score = final_score
    
    if avg_score >= 70:
        recommendations.append("Strong AI-generated patterns detected across multiple metrics")
        if breakdown.ast > 60:
            recommendations.append("Highly predictable AST structure typical of LLM output")
        if breakdown.stylometry > 60:
            recommendations.append("Uniform coding style suggests AI authorship")
        if breakdown.perplexity > 60:
            recommendations.append("Very consistent token patterns - characteristic of AI generation")
        recommendations.append("This code shows classic AI-generated characteristics")
    elif avg_score >= 50:
        recommendations.append("Mixed patterns detected - code shows some AI-influenced characteristics")
        if breakdown.ast > breakdown.stylometry:
            recommendations.append("AI influence primarily in code structure and organization")
        if breakdown.stylometry > breakdown.ast:
            recommendations.append("AI influence primarily in coding style and naming conventions")
        if breakdown.perplexity > 55:
            recommendations.append("Slightly over-optimized token patterns suggest AI assistance")
    elif avg_score >= 30:
        recommendations.append("Primarily human-written with possible AI assistance or editing")
        if breakdown.perplexity < 40:
            recommendations.append("Natural variation in token usage indicates human authorship")
        if breakdown.stylometry < 45:
            recommendations.append("Inconsistent style patterns are typical of human-written code")
        if breakdown.ast < 40:
            recommendations.append("Code structure shows natural human organization patterns")
    else:
        recommendations.append("Strong human writing characteristics detected")
        if breakdown.perplexity < 30:
            recommendations.append("Excellent natural language flow suggests purely human origin")
        if breakdown.stylometry < 35:
            recommendations.append("Diverse naming and style patterns confirm human authorship")
        recommendations.append("No significant AI-generated patterns found in this code")
    
    return recommendations[:3]

@router.get("/result/{analysis_id}")
async def get_result(analysis_id: str):
    if analysis_id in analysis_cache:
        return analysis_cache[analysis_id]
    raise HTTPException(status_code=404, detail="Analysis not found")
