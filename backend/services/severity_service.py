def evaluate_severity_and_priority(issue_type: str, raw_severity: int = 5, user_text: str = "") -> dict:
    """
    Evaluates severity (1-10), priority (Emergency, High, Standard), and transparent explanation.
    """
    text_lower = user_text.lower()
    issue_lower = issue_type.lower()
    
    # Check Emergency criteria
    if "wire" in issue_lower or "electrical" in issue_lower or "collapse" in issue_lower or "main burst" in text_lower or "live wire" in text_lower:
        severity = max(raw_severity, 9)
        priority = "Emergency"
        reason = f"Emergency priority assigned due to immediate severe hazard ({issue_type}) risking public safety or life."
    # Check High criteria
    elif "pothole" in issue_lower or "road damage" in issue_lower or "drain" in issue_lower or "leak" in issue_lower or "dangerous" in text_lower or raw_severity >= 7:
        severity = max(raw_severity, 7)
        priority = "High"
        reason = f"High priority assigned because {issue_type.lower()} impacts vehicle traffic flow or infrastructure structural stability."
    # Standard criteria
    else:
        severity = min(raw_severity, 6)
        priority = "Standard"
        reason = f"Standard priority assigned for routine municipal maintenance ({issue_type.lower()})."

    return {
        "severity": severity,
        "priority": priority,
        "reason": reason
    }
