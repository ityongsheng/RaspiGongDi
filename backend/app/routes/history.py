from flask import Blueprint, Response, jsonify, request

from ..services.history_service import HistoryService

history_bp = Blueprint("history", __name__)
history_service = HistoryService()


@history_bp.get("/events")
def history_events():
    range_key = request.args.get("range", "today")
    limit = int(request.args.get("limit", 200))
    events = history_service.list_events(range_key=range_key, limit=limit)
    return jsonify([event.to_dict() for event in events])


@history_bp.get("/summary")
def history_summary():
    range_key = request.args.get("range", "today")
    return jsonify(history_service.summary(range_key=range_key))


@history_bp.get("/export")
def export_csv():
    range_key = request.args.get("range", "today")
    content = history_service.export_csv(range_key=range_key)
    filename = f"history_{range_key}.csv"
    return Response(
        content,
        mimetype="text/csv",
        headers={"Content-Disposition": f"attachment; filename={filename}"},
    )
