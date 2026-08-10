DEPARTMENT_MAP = {
    "pothole": "Public Works",
    "road damage": "Public Works",
    "garbage accumulation": "Sanitation",
    "garbage": "Sanitation",
    "broken streetlight": "Electrical",
    "streetlight": "Electrical",
    "exposed electrical wires": "Electrical",
    "electrical wire": "Electrical",
    "water leakage": "Water Department",
    "water leak": "Water Department",
    "drainage problem": "Drainage",
    "drainage": "Drainage",
}

DEPARTMENT_CODES = {
    "Public Works": "DPW",
    "Sanitation": "SAN",
    "Electrical": "ELE",
    "Water Department": "WTR",
    "Drainage": "DRN"
}

def route_issue_to_department(issue_type: str) -> dict:
    """
    Determines responsible municipal department based on issue type.
    """
    issue_lower = issue_type.lower().strip()
    
    matched_dept = "Public Works" # default fallback department
    for key, dept_name in DEPARTMENT_MAP.items():
        if key in issue_lower:
            matched_dept = dept_name
            break

    code = DEPARTMENT_CODES.get(matched_dept, "GEN")
    return {
        "department_name": matched_dept,
        "department_code": code,
        "reason": f"Automatically routed to {matched_dept} based on problem classification '{issue_type}'."
    }
