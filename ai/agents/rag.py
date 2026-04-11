# Stream B: Logic for Retrieval Augmented Generation.
"""
Stream B — RAG Query Agent
Answers clinical questions about a specific patient
using only their stored notes in ChromaDB.
Hallucination is prevented by:
  1. Strict patient_id filter on retrieval
  2. "Data not found" fallback prompt
  3. Second LLM verification pass
"""

import os
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import ChatPromptTemplate
from schemas.chat import ChatResponse, SourceChunk, ChatMessage
from db.ingest import retrieve_for_patient
from agents.gemini_guard import ensure_quota_open, register_llm_exception


# ── RAG answer prompt ─────────────────────────────────────────────────────────
RAG_PROMPT = ChatPromptTemplate.from_messages([
    (
        "system",
        """You are a clinical assistant with access ONLY to the patient records shown below.

STRICT RULES:
1. Answer using ONLY information from the context provided.
2. If the answer is not in the context, reply EXACTLY with:
   "Data not found in patient history."
3. Never guess medication doses, lab values, or doctor names.
4. Be concise — one short paragraph maximum.
5. Do not offer clinical advice or diagnosis.

Patient records context:
{context}""",
    ),
    (
        "human",
        "{question}",
    ),
])


# ── Verification prompt ───────────────────────────────────────────────────────
VERIFY_PROMPT = """You are a safety checker for a hospital AI system.

Does the following answer contain ANY medical claim not found in the context below?

Answer: {answer}

Context: {context}

Reply with exactly one word: PASS or FAIL"""


# ── Main RAG function ─────────────────────────────────────────────────────────
def run_rag_query(
    patient_id: str,
    query: str,
    history: list[ChatMessage] = None,
) -> ChatResponse:
    """
    Retrieves relevant chunks for the patient, answers the query,
    and verifies the answer before returning.
    """
    # Step 1: Retrieve relevant chunks (patient-scoped)
    chunks = retrieve_for_patient(patient_id, query, k=4)

    if not chunks:
        return ChatResponse(
            answer="Data not found in patient history.",
            sources=[],
            verified=True,
            fallback="No records found for this patient in the knowledge base.",
        )

    # Step 2: Build context string with citations
    context_parts = []
    for chunk in chunks:
        context_parts.append(
            f"[chunk_id: {chunk['chunk_id']}] "
            f"[{chunk['note_type']} by {chunk['author_role']} at {chunk['timestamp']}]\n"
            f"{chunk['source_text']}"
        )
    context = "\n\n---\n\n".join(context_parts)

    # Step 3: Build message history for multi-turn
    messages = []
    if history:
        for msg in history[-6:]:  # last 3 turns max — keep context window lean
            messages.append((msg.role, msg.content))

    # Step 4: Get answer from LLM
    try:
        ensure_quota_open()
        llm = ChatGoogleGenerativeAI(
            model="gemini-2.0-flash",
            temperature=0,
            google_api_key=os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY"),
        )

        chain = RAG_PROMPT | llm
        response = chain.invoke({"context": context, "question": query})
        answer = response.content.strip()

        # Step 5: Verify
        ensure_quota_open()
        verify_llm = ChatGoogleGenerativeAI(
            model="gemini-2.0-flash",
            temperature=0,
            google_api_key=os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY"),
        )
        verify_result = verify_llm.invoke(
            VERIFY_PROMPT.format(answer=answer, context=context)
        )
        verified = verify_result.content.strip().upper() == "PASS"
    except Exception as exc:
        register_llm_exception(exc)
        raise

    # If verification fails, return the fallback — never the unverified answer
    if not verified:
        return ChatResponse(
            answer="Data not found in patient history.",
            sources=[SourceChunk(**{k: chunk[k] for k in SourceChunk.model_fields}) for chunk in chunks],
            verified=False,
            fallback="Answer could not be verified against patient records.",
        )

    sources = [
        SourceChunk(
            chunk_id=c["chunk_id"],
            source_text=c["source_text"],
            timestamp=c["timestamp"],
            author_role=c["author_role"],
            note_type=c["note_type"],
        )
        for c in chunks
    ]

    return ChatResponse(answer=answer, sources=sources, verified=True)