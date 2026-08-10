import os
import logging
from services.gemini_service import compare_before_after_with_gemini, get_gemini_api_key

logger = logging.getLogger("civix.verification")

def verify_repair(before_image_path: str, after_image_path: str, ticket_context: dict = None) -> dict:
    """
    Performs semantic before vs after repair verification using Gemini Multimodal AI.
    Delegates to compare_before_after_with_gemini with full ticket metadata context.
    """
    return compare_before_after_with_gemini(before_image_path, after_image_path, ticket_context)


