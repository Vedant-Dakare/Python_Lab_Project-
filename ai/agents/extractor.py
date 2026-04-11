"""
Stream A — Clinical Note Extractor
LangChain + Pydantic parser.
Turns messy nurse/doctor notes into strict structured JSON.
"""

import os
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import PydanticOutputParser
from schemas.extraction import ClinicalExtraction
from agents.gemini_guard import ensure_quota_open, register_llm_exception
import pandas as pd


# ── Output parser ────────────────────────────────────────────────────────────
parser = PydanticOutputParser(pydantic_object=ClinicalExtraction)


# ── Extraction prompt ─────────────────────────────────────────────────────────
EXTRACTION_PROMPT = ChatPromptTemplate.from_messages([
    (
        "system",
        """You are a clinical data parser working in a hospital ward system.

YOUR ONLY JOB: Extract structured facts from the clinical note below.

STRICT RULES — violating any of these makes the output unusable:
1. Extract ONLY what is explicitly written. Never infer or guess.
2. If a value is not in the note, omit it entirely — do not put null or "unknown".
3. For every fact you extract, include the exact source_text (the original words).
4. current_status must be one factual sentence only — no clinical opinion.
5. Output ONLY valid JSON. No preamble, no explanation, no markdown fences.

{format_instructions}""",
    ),
    (
        "human",
        "Clinical note:\n\n{note}",
    ),
])


# ── Verification prompt ───────────────────────────────────────────────────────
VERIFY_PROMPT = """You are a safety checker for a hospital AI system.

Does the following extracted JSON contain ANY medical claim not directly
supported by the source note below?

Extracted JSON:
{extracted}

Source note:
{note}

Reply with exactly one word: PASS or FAIL"""


# ── Trend calculator ──────────────────────────────────────────────────────────
def calculate_trends(vitals_history: list[dict]) -> list[dict]:
    """
    Takes a list of vitals snapshots (dicts with shift number + vital values)
    and returns trend analysis per vital sign.
    """
    if not vitals_history:
        return []

    df = pd.DataFrame(vitals_history)
    results = []

    vital_fields = ["hr", "bp_systolic", "bp_diastolic", "temp", "spo2", "rr"]

    for vital in vital_fields:
        if vital not in df.columns:
            continue

        series = df[vital].dropna()
        if len(series) < 2:
            continue

        delta = series.diff().mean()
        values = series.tolist()
        shifts = [f"S{i+1}" for i in range(len(values))]

        # Clinical significance thresholds
        flagged = False
        if vital == "hr" and abs(delta) > 5:
            flagged = True
        elif vital == "bp_systolic" and abs(delta) > 10:
            flagged = True
        elif vital == "spo2" and delta < -1:
            flagged = True
        elif vital == "rr" and abs(delta) > 2:
            flagged = True
        elif vital == "temp" and abs(delta) > 0.5:
            flagged = True

        if delta > 2:
            direction = "deteriorating" if vital != "spo2" else "improving"
        elif delta < -2:
            direction = "improving" if vital != "spo2" else "deteriorating"
        else:
            direction = "stable"

        results.append({
            "vital":     vital,
            "values":    values,
            "shifts":    shifts,
            "direction": direction,
            "delta":     round(float(delta), 2),
            "flagged":   flagged,
        })

    return results


# ── Main extraction function ──────────────────────────────────────────────────
def run_extractor(note: str) -> tuple[ClinicalExtraction, bool]:
    """
    Returns (ClinicalExtraction, verified: bool).
    verified=False means the guard caught a potential hallucination.
    """
    try:
        ensure_quota_open()

        llm = ChatGoogleGenerativeAI(
            model="gemini-2.0-flash",
            temperature=0,
            google_api_key=os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY"),
        )

        # Step 1: Extract
        chain = EXTRACTION_PROMPT | llm | parser
        extraction: ClinicalExtraction = chain.invoke({
            "note": note,
            "format_instructions": parser.get_format_instructions(),
        })

        # Step 2: Verify with a cheap model
        ensure_quota_open()
        verify_llm = ChatGoogleGenerativeAI(
            model="gemini-2.0-flash",
            temperature=0,
            google_api_key=os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY"),
        )
        verify_result = verify_llm.invoke(
            VERIFY_PROMPT.format(
                extracted=extraction.model_dump_json(indent=2),
                note=note,
            )
        )
        verified = verify_result.content.strip().upper() == "PASS"
        return extraction, verified
    except Exception as exc:
        register_llm_exception(exc)
        raise