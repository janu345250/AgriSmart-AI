from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db
from models.models import RouteHistory, AgriculturalService
from services.astar_service import route_finder

routes_bp = Blueprint('routes_bp', __name__, url_prefix='/api/routes')

@routes_bp.route('/villages', methods=['GET'])
def get_villages():
    """Return available starting farmer villages/locations"""
    villages = route_finder.get_all_villages()
    return jsonify({'success': True, 'villages': villages})

@routes_bp.route('/services', methods=['GET'])
def get_services():
    """Return agricultural destinations with optional category filter"""
    category = request.args.get('category')
    services = route_finder.get_all_services(category)
    return jsonify({'success': True, 'services': services})

@routes_bp.route('/calculate', methods=['POST'])
def calculate_route():
    """
    Execute genuine A* search from start_node to goal_node
    Accepts: { start_id, goal_id, optimization: 'distance' | 'time' }
    """
    data = request.get_json() or {}
    start_id = data.get('start_id')
    goal_id = data.get('goal_id')
    optimization = data.get('optimization', 'distance')

    if not start_id or not goal_id:
        return jsonify({'error': 'start_id and goal_id are required fields'}), 400

    try:
        result = route_finder.find_route_astar(start_id, goal_id, optimization)
        
        # If user is authenticated, record in route history
        user_id = None
        try:
            from flask_jwt_extended import verify_jwt_in_request
            verify_jwt_in_request(optional=True)
            user_id = get_jwt_identity()
        except Exception:
            pass

        if user_id and result.get('success'):
            try:
                history_entry = RouteHistory(
                    user_id=int(user_id),
                    start_location=result['start_node']['name'],
                    destination_location=result['destination_node']['name'],
                    facility_type=result['destination_node'].get('category', 'Agri Service'),
                    optimization_mode=optimization,
                    total_distance_km=result['total_distance_km'],
                    total_time_mins=result['total_time_mins'],
                    path_nodes_json=result['path'],
                    explored_nodes_count=result['explored_nodes_count']
                )
                db.session.add(history_entry)
                db.session.commit()
                result['history_id'] = history_entry.id
            except Exception as e:
                db.session.rollback()

        return jsonify(result)
    except ValueError as ve:
        return jsonify({'error': str(ve)}), 400
    except Exception as e:
        return jsonify({'error': f'A* routing engine error: {str(e)}'}), 500

@routes_bp.route('/history', methods=['GET'])
@jwt_required()
def get_route_history():
    """Get farmer's recent route searches"""
    user_id = get_jwt_identity()
    records = RouteHistory.query.filter_by(user_id=int(user_id)).order_by(RouteHistory.created_at.desc()).limit(20).all()
    return jsonify({
        'success': True,
        'history': [r.to_dict() for r in records]
    })
