from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from enum import Enum

class LanguageEnum(str, Enum):
    javascript = "javascript"
    python = "python"
    java = "java"
    cpp = "cpp"
    typescript = "typescript"

class AnalysisRequest(BaseModel):
    code: str = Field(..., min_length=1, max_length=100000, description="Code to analyze")
    language: LanguageEnum = Field(..., description="Programming language")
    file_name: Optional[str] = Field(None, description="Optional file name")

class ASTDetails(BaseModel):
    depth: int
    node_count: int
    avg_branching: float
    patterns_found: List[str]
    ai_signature_match: float

class StylometryDetails(BaseModel):
    variable_randomness: float
    naming_consistency: float
    comment_density: float
    nesting_score: float
    patterns: Dict[str, Any]

class PerplexityDetails(BaseModel):
    avg_perplexity: float
    token_count: int
    smoothness_score: float
    irregularity_count: int

class BehaviorDetails(BaseModel):
    input_method: str
    timing_score: float
    keystroke_pattern: float

class Breakdown(BaseModel):
    ast: float = Field(..., ge=0, le=100)
    stylometry: float = Field(..., ge=0, le=100)
    perplexity: float = Field(..., ge=0, le=100)
    behavior: float = Field(..., ge=0, le=100)

class Details(BaseModel):
    ast_details: Optional[ASTDetails] = None
    stylometry_details: Optional[StylometryDetails] = None
    perplexity_details: Optional[PerplexityDetails] = None
    behavior_details: Optional[BehaviorDetails] = None

class AnalysisResult(BaseModel):
    score: float = Field(..., ge=0, le=100)
    label: str
    breakdown: Breakdown
    details: Details
    recommendations: List[str]

class AnalysisResponse(BaseModel):
    analysis_id: str
    status: str
    result: Optional[AnalysisResult] = None

class ErrorResponse(BaseModel):
    detail: str
