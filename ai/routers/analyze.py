# Routes for data analysis and Stream A/C processing.
from fastapi import APIRouter, HTTPException
from schemas.extraction import AnalyzeRequest, AnalyzeResponse, ClinicalExtraction
from agents.extractor import run_extractor, calculate_trends
from engines.news2 import calculate_news2
from engines.risk_score import calculate_risk_score
from db.ingest import embed_and_store
from datetime import datetime, timezone

router = APIRouter(prefix="/analyze", tags=["analyze"])


@router.post("", response_model=AnalyzeResponse)
async def analyze_note(req: AnalyzeRequest):
    """
    Main endpoint called by Express after a nurse submits a clinical note.

    Flow:
    1. Run LangChain extractor (Stream A)
    2. Verify the extraction
    3. Embed + store chunks in ChromaDB
    4. Calculate NEWS2 from extracted vitals
    5. Calculate risk score
    6. Return full AnalyzeResponse
    """
    try:
        # Step 1 + 2: Extract and verify
        extraction, verified = run_extractor(req.note)

        # Normalize to schema instance so response validation stays stable in tests/mocks.
        if not isinstance(extraction, ClinicalExtraction):
            raw_extraction = extraction

            # Prefer .dict() first because MagicMock exposes arbitrary attrs,
            # while tests explicitly provide dict() payloads.
            if hasattr(raw_extraction, "dict") and callable(raw_extraction.dict):
                candidate = raw_extraction.dict()
                if isinstance(candidate, dict):
                    raw_extraction = candidate
            elif hasattr(raw_extraction, "model_dump") and callable(raw_extraction.model_dump):
                candidate = raw_extraction.model_dump()
                if isinstance(candidate, dict):
                    raw_extraction = candidate

            extraction = ClinicalExtraction.model_validate(raw_extraction)

        # Step 3: Ingest into ChromaDB
        chroma_ids = embed_and_store(
            patient_id=req.patient_id,
            text=req.note,
            note_type=req.note_type,
            author_role=req.author_role,
            timestamp=datetime.now(timezone.utc).isoformat(),
        )

        # Step 4: NEWS2 from extracted vitals snapshot
        news2_score = 0
        if extraction.vitals_snapshot:
            news2_score = calculate_news2(extraction.vitals_snapshot)

        # Step 5: Trends — Express passes vitals history; default empty here
        # (Express controller enriches this before saving to MongoDB)
        trends_raw = []
        trend_objects = [
            type("T", (), {"direction": t["direction"], "flagged": t["flagged"]})()
            for t in trends_raw
        ]
        risk_score = calculate_risk_score(
            news2_score=news2_score,
            trends=trend_objects,
            unacknowledged_critical_tasks=len([
                t for t in extraction.tasks if t.priority.value == "critical"
            ]),
        )

        return AnalyzeResponse(
            patient_id=req.patient_id,
            extracted=extraction,
            trends=[],          # Trends are computed by Express using full history from MongoDB
            news2_score=news2_score,
            risk_score=risk_score,
            chroma_ids=chroma_ids,
            verified=verified,
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/trends")
async def compute_trends(payload: dict):
    """
    Separate endpoint for Express to request trend analysis
    when it has the full vitals history from MongoDB.

    Payload: { patient_id, vitals_history: [...VitalsSnapshot] }
    """
    try:
        history = payload.get("vitals_history", [])
        trends = calculate_trends(history)
        return {"trends": trends}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))