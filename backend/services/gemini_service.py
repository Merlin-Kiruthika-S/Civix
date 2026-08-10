import os
import json
import logging
import urllib.request
import io
from PIL import Image
import google.generativeai as genai
from dotenv import load_dotenv

logger = logging.getLogger("civix.gemini")

def get_gemini_api_key() -> str:
    """Dynamically fetches GEMINI_API_KEY from environment or .env file."""
    if "GEMINI_API_KEY" in os.environ:
        k = os.environ["GEMINI_API_KEY"].strip()
        if k and k != "your_real_key_here":
            try:
                genai.configure(api_key=k)
            except Exception:
                pass
            return k
        else:
            return ""

    backend_dir = os.path.dirname(os.path.dirname(__file__))
    root_dir = os.path.dirname(backend_dir)

    for env_path in [os.path.join(backend_dir, ".env"), os.path.join(root_dir, ".env")]:
        if os.path.exists(env_path):
            load_dotenv(env_path, override=False)
            k = os.getenv("GEMINI_API_KEY", "").strip()
            if k and k != "your_real_key_here":
                try:
                    genai.configure(api_key=k)
                except Exception:
                    pass
                return k

    return ""


SYSTEM_PROMPT = """You are a civic infrastructure analysis AI.
Analyze the provided image only for visible urban infrastructure problems.
Identify all clearly visible civic issues.
Do not invent issues that cannot be visually supported.

For every issue detected, provide a JSON object with EXACTLY these keys:
- "issue_type": One of ["Pothole", "Garbage Accumulation", "Broken Streetlight", "Water Leakage", "Drainage Problem", "Road Damage", "Exposed Electrical Wires"]
- "description": Concise details of what is seen
- "severity": Integer from 1 to 10
- "priority": One of ["Emergency", "High", "Standard"]
- "department": One of ["Public Works", "Sanitation", "Electrical", "Water Department", "Drainage"]
- "confidence": Integer from 0 to 100
- "reason": Explanation of why this severity and priority were assigned

Return ONLY a valid JSON array of objects without markdown formatting or code block backticks if possible, or wrapped in standard json markdown.
Example format:
[
  {
    "issue_type": "Pothole",
    "description": "Deep asphalt pothole near pedestrian crossing",
    "severity": 8,
    "priority": "High",
    "department": "Public Works",
    "confidence": 92,
    "reason": "High priority because the pothole is large, located on a active roadway, presenting severe vehicle hazard."
  }
]
"""

def open_image_source(image_path_or_url: str) -> Image.Image:
    """Helper to open PIL Image from local file path or remote HTTP URL."""
    if image_path_or_url.startswith("http://") or image_path_or_url.startswith("https://"):
        req = urllib.request.Request(image_path_or_url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=10) as response:
            return Image.open(io.BytesIO(response.read())).convert('RGB')
    return Image.open(image_path_or_url).convert('RGB')


AVAILABLE_GEMINI_MODELS = [
    "gemini-2.5-flash",
    "gemini-2.0-flash",
    "gemini-1.5-flash",
    "gemini-1.5-pro",
    "gemini-flash-latest"
]

def get_generative_model():
    """Initializes a GenerativeModel using the best available active Gemini model."""
    api_key = get_gemini_api_key()
    if api_key:
        try:
            genai.configure(api_key=api_key)
        except Exception:
            pass

    for model_name in AVAILABLE_GEMINI_MODELS:
        try:
            return genai.GenerativeModel(model_name)
        except Exception:
            continue
    return genai.GenerativeModel("gemini-2.5-flash")


def analyze_with_gemini(image_path: str, user_description: str = "") -> list:
    """
    Analyzes an image using Google Gemini API.
    Returns list of issue dicts or raises an exception if Gemini is unavailable or returns invalid JSON.
    """
    api_key = get_gemini_api_key()
    if not api_key:
        raise ValueError("GEMINI_API_KEY is not set or empty in environment / .env file")

    try:
        img = open_image_source(image_path)
        model = get_generative_model()
        
        prompt_text = SYSTEM_PROMPT
        if user_description and user_description.strip():
            prompt_text += f"\nAdditional Context from Citizen: {user_description.strip()}"
            
        response = model.generate_content([img, prompt_text])
        
        if not response or not response.text:
            raise ValueError("Empty response from Gemini API")
            
        raw_text = response.text.strip()
        
        if raw_text.startswith("```json"):
            raw_text = raw_text[7:]
        if raw_text.startswith("```"):
            raw_text = raw_text[3:]
        if raw_text.endswith("```"):
            raw_text = raw_text[:-3]
        raw_text = raw_text.strip()
        
        data = json.loads(raw_text)
        
        if isinstance(data, dict):
            if "issues" in data and isinstance(data["issues"], list):
                data = data["issues"]
            else:
                data = [data]
                
        if not isinstance(data, list):
            raise ValueError("Gemini response was not a valid list of issues")
            
        validated = []
        for item in data:
            if isinstance(item, dict) and "issue_type" in item and "severity" in item:
                validated.append({
                    "issue_type": str(item.get("issue_type", "Pothole")),
                    "description": str(item.get("description", "Civic issue detected")),
                    "severity": int(item.get("severity", 5)),
                    "priority": str(item.get("priority", "Standard")),
                    "department": str(item.get("department", "Public Works")),
                    "confidence": int(item.get("confidence", 85)),
                    "reason": str(item.get("reason", "Detected via multimodal visual inspection."))
                })
                
        if not validated:
            raise ValueError("No valid issue objects found in Gemini JSON output")
            
        return validated

    except Exception as e:
        logger.warning(f"Gemini API analysis failed: {str(e)}")
        raise e


def compare_before_after_with_gemini(
    before_image_path: str,
    after_image_path: str,
    ticket_context: dict = None
) -> dict:
    """
    Performs semantic visual comparison between BEFORE repair image and AFTER repair image using Gemini Multimodal AI.
    Includes full ticket context (ticket_number, issue_type, description, department, location_name, ward).
    Enforces deterministic safety rules on JSON output.
    """
    ctx = ticket_context or {}
    ticket_num = ctx.get("ticket_number", "TCK-UNKNOWN")
    issue_type = ctx.get("issue_type", "Civic Infrastructure Issue")
    issue_desc = ctx.get("description", "Reported civic complaint")
    department = ctx.get("department_name", "Public Works")
    location = ctx.get("location_name", "Municipal Ward Area")

    api_key = get_gemini_api_key()
    if not api_key:
        logger.warning("GEMINI_API_KEY is not set or empty in environment. Returning AI Verification Unavailable.")
        return {
            "ai_provider": "AI Verification Unavailable",
            "verification_status": "NEEDS_REVIEW",
            "match_score": 0.0,
            "same_issue": False,
            "same_location_context": False,
            "repair_evidence": False,
            "confidence": 0.0,
            "explanation": "AI verification could not be completed. Manual inspection is required."
        }

    try:
        img_before = open_image_source(before_image_path)
        img_after = open_image_source(after_image_path)

        model = get_generative_model()

        compare_prompt = f"""You are an expert municipal infrastructure inspector AI performing formal before vs after repair verification.

Ticket Context:
- Ticket Number: {ticket_num}
- Issue Type: {issue_type}
- Description: {issue_desc}
- Department: {department}
- Location: {location}

Image 1 is the BEFORE photo showing the original reported complaint.
Image 2 is the AFTER photo submitted as proof of repair or resolution.

Analyze Image 1 (BEFORE) and Image 2 (AFTER) semantically against the reported issue context.
Determine:
1. "before_issue": Short description of the issue in Image 1.
2. "after_condition": Short description of the scene in Image 2.
3. "same_issue": Boolean (true/false). Do both images show the SAME category/type of civic problem?
4. "same_location_context": Boolean (true/false). Is there visual evidence/consistency that Image 2 is at the SAME physical site/location as Image 1?
5. "repair_evidence": Boolean (true/false). Does Image 2 actually demonstrate that the reported problem was repaired/restored, rather than showing an unrelated object (e.g. medical mask, doctor, pet, indoor room), standing water/flooding, or zero repair work?
6. "semantic_match_score": Integer 0 to 100 representing confidence that the repair was genuinely completed at the reported site.
7. "confidence": Integer 0 to 100 representing your AI evaluation confidence.
8. "verification_status": Exactly one of ["VERIFIED", "REJECTED", "NEEDS_REVIEW"].
   - "VERIFIED": Strong visual evidence that the reported problem was repaired at the location.
   - "REJECTED": After image is unrelated (e.g. medical mask, doctor, pet, random object), fake, contradictory, or clearly not evidence of repair.
   - "NEEDS_REVIEW": Ambiguous, standing water/flooding, or insufficient visual evidence.
9. "reason": Concise, human-readable explanation justifying your assessment.

Return ONLY a valid JSON object without markdown code backticks or formatting:
{{
  "before_issue": "Large asphalt pothole",
  "after_condition": "Medical mask and stethoscope",
  "same_issue": false,
  "same_location_context": false,
  "repair_evidence": false,
  "semantic_match_score": 2,
  "confidence": 98,
  "verification_status": "REJECTED",
  "reason": "The after image shows a doctor with a medical mask which is completely unrelated to the reported road pothole and does not provide evidence of repair."
}}
"""

        response = model.generate_content([img_before, img_after, compare_prompt])

        if not response or not response.text:
            raise ValueError("Empty response from Gemini API")

        raw_text = response.text.strip()
        if raw_text.startswith("```json"):
            raw_text = raw_text[7:]
        if raw_text.startswith("```"):
            raw_text = raw_text[3:]
        if raw_text.endswith("```"):
            raw_text = raw_text[:-3]
        raw_text = raw_text.strip()

        data = json.loads(raw_text)

        same_issue = bool(data.get("same_issue", False))
        same_location = bool(data.get("same_location_context", False))
        repair_evidence = bool(data.get("repair_evidence", False))
        match_score = float(data.get("semantic_match_score", data.get("match_score", 0)))
        confidence = float(data.get("confidence", 85))
        raw_status = str(data.get("verification_status", "NEEDS_REVIEW")).upper().strip()
        reason = str(data.get("reason", data.get("explanation", "Gemini AI visual evaluation completed."))).strip()

        # Deterministic Safety & Business Rule Enforcement
        if not same_issue or not same_location or not repair_evidence or raw_status == "REJECTED":
            status = "REJECTED"
            match_score = min(match_score, 12.5)
            same_issue = False
            same_location = False
            repair_evidence = False
        elif match_score < 75.0 or confidence < 70.0 or raw_status in ["NEEDS_REVIEW", "NEEDS REVIEW"]:
            status = "NEEDS_REVIEW"
            match_score = max(15.0, min(match_score, 65.0))
        else:
            status = "VERIFIED"
            match_score = max(75.0, min(98.0, match_score))

        return {
            "ai_provider": "Gemini Multimodal AI",
            "verification_status": status,
            "match_score": round(match_score, 1),
            "same_issue": same_issue,
            "same_location_context": same_location,
            "repair_evidence": repair_evidence,
            "confidence": round(confidence, 1),
            "explanation": reason
        }

    except Exception as e:
        logger.warning(f"Gemini before/after comparison failed ({str(e)}). Returning NEEDS_REVIEW.")
        return {
            "ai_provider": "AI Verification Unavailable",
            "verification_status": "NEEDS_REVIEW",
            "match_score": 0.0,
            "same_issue": False,
            "same_location_context": False,
            "repair_evidence": False,
            "confidence": 0.0,
            "explanation": "AI verification could not be completed. Manual inspection is required."
        }



