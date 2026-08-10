import math

def haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """
    Calculates distance between two GPS coordinates in meters using Haversine formula.
    """
    R = 6371000  # Radius of Earth in meters
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lon2 - lon1)

    a = (math.sin(delta_phi / 2) ** 2 +
         math.cos(phi1) * math.cos(phi2) * math.sin(delta_lambda / 2) ** 2)
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))

    return R * c

def check_duplicate_complaint(
    latitude: float,
    longitude: float,
    issue_type: str,
    active_tickets: list,
    radius_meters: float = 50.0
) -> dict:
    """
    Checks if a newly detected issue matches an existing master ticket within radius_meters (default 50m)
    and identical issue_type.
    """
    if not active_tickets:
        return {
            "is_duplicate": False,
            "master_ticket_id": None,
            "master_ticket_number": None,
            "distance_meters": None,
            "confirmations_count": 1,
            "reason": "No existing complaints in nearby radius."
        }

    for ticket in active_tickets:
        # Check issue matching
        ticket_issue_type = getattr(ticket, "issue_type", None)
        if not ticket_issue_type and hasattr(ticket, "issue"):
            ticket_issue_type = ticket.issue.issue_type
            
        if not ticket_issue_type or ticket_issue_type.lower() != issue_type.lower():
            continue

        # Extract lat/lon
        t_lat = getattr(ticket, "latitude", None)
        t_lon = getattr(ticket, "longitude", None)
        
        if t_lat is None and hasattr(ticket, "issue") and hasattr(ticket.issue, "report"):
            t_lat = ticket.issue.report.latitude
            t_lon = ticket.issue.report.longitude

        if t_lat is not None and t_lon is not None:
            dist = haversine_distance(latitude, longitude, t_lat, t_lon)
            if dist <= radius_meters:
                confirmations = getattr(ticket, "confirmations_count", 1) + 1
                ticket_num = getattr(ticket, "ticket_number", f"TCK-{ticket.id}")
                return {
                    "is_duplicate": True,
                    "master_ticket_id": ticket.id,
                    "master_ticket_number": ticket_num,
                    "distance_meters": round(dist, 1),
                    "confirmations_count": confirmations,
                    "reason": f"Matches master ticket {ticket_num} located {round(dist, 1)}m away ({confirmations} citizen confirmations)."
                }

    return {
        "is_duplicate": False,
        "master_ticket_id": None,
        "master_ticket_number": None,
        "distance_meters": None,
        "confirmations_count": 1,
        "reason": f"New unique report (No matching '{issue_type}' within {radius_meters}m)."
    }
