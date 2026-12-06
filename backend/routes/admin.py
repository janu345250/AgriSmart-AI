from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db
from models.models import User, Farm, CropRecommendation, SoilReport, DiseaseScan, FarmingTask, FarmingArticle, ChatHistory

admin_bp = Blueprint('admin', __name__, url_prefix='/api/admin')

def require_admin(user_id):
    user = User.query.get(user_id)
    if not user or user.role != 'admin':
        return False, user
    return True, user

@admin_bp.route('/statistics', methods=['GET'])
@jwt_required()
def get_system_statistics():
    user_id = int(get_jwt_identity())
    is_adm, user = require_admin(user_id)
    if not is_adm:
        return jsonify({'error': 'Access denied: Administrator privileges required'}), 403

    total_users = User.query.count()
    total_farmers = User.query.filter_by(role='farmer').count()
    total_admins = User.query.filter_by(role='admin').count()
    total_farms = Farm.query.count()
    total_crop_recs = CropRecommendation.query.count()
    total_soil_reports = SoilReport.query.count()
    total_disease_scans = DiseaseScan.query.count()
    total_tasks = FarmingTask.query.count()
    total_articles = FarmingArticle.query.count()
    total_chats = ChatHistory.query.count()

    # Recent activity
    recent_users = User.query.order_by(User.created_at.desc()).limit(5).all()
    recent_recs = CropRecommendation.query.order_by(CropRecommendation.created_at.desc()).limit(5).all()
    recent_scans = DiseaseScan.query.order_by(DiseaseScan.created_at.desc()).limit(5).all()

    return jsonify({
        'overview': {
            'total_users': total_users,
            'total_farmers': total_farmers,
            'total_admins': total_admins,
            'total_farms': total_farms,
            'total_crop_recommendations': total_crop_recs,
            'total_soil_reports': total_soil_reports,
            'total_disease_scans': total_disease_scans,
            'total_tasks': total_tasks,
            'total_articles': total_articles,
            'total_chats': total_chats
        },
        'recent_users': [u.to_dict() for u in recent_users],
        'recent_recommendations': [r.to_dict() for r in recent_recs],
        'recent_scans': [s.to_dict() for s in recent_scans]
    }), 200

@admin_bp.route('/users', methods=['GET'])
@jwt_required()
def list_users():
    user_id = int(get_jwt_identity())
    is_adm, _ = require_admin(user_id)
    if not is_adm:
        return jsonify({'error': 'Access denied: Administrator privileges required'}), 403

    users = User.query.order_by(User.created_at.desc()).all()
    return jsonify({
        'count': len(users),
        'users': [u.to_dict() for u in users]
    }), 200

@admin_bp.route('/users/<int:target_user_id>/role', methods=['PUT'])
@jwt_required()
def update_user_role(target_user_id):
    user_id = int(get_jwt_identity())
    is_adm, current_user = require_admin(user_id)
    if not is_adm:
        return jsonify({'error': 'Access denied: Administrator privileges required'}), 403

    target_user = User.query.get(target_user_id)
    if not target_user:
        return jsonify({'error': 'User not found'}), 404

    data = request.get_json() or {}
    new_role = data.get('role')
    if new_role not in ['farmer', 'admin']:
        return jsonify({'error': 'Role must be either "farmer" or "admin"'}), 400

    # Prevent admin from demoting themselves if they are the only admin
    if target_user.id == current_user.id and new_role != 'admin':
        admin_count = User.query.filter_by(role='admin').count()
        if admin_count <= 1:
            return jsonify({'error': 'Cannot demote the sole administrator'}), 400

    target_user.role = new_role
    db.session.commit()

    return jsonify({
        'message': f"User {target_user.full_name}'s role updated to {new_role}",
        'user': target_user.to_dict()
    }), 200
