from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db
from models.models import Farm

farms_bp = Blueprint('farms', __name__, url_prefix='/api/farms')

@farms_bp.route('', methods=['GET'])
@jwt_required()
def get_user_farms():
    user_id = int(get_jwt_identity())
    farms = Farm.query.filter_by(user_id=user_id).order_by(Farm.created_at.desc()).all()
    return jsonify({
        'count': len(farms),
        'farms': [f.to_dict() for f in farms]
    }), 200

@farms_bp.route('', methods=['POST'])
@jwt_required()
def create_farm():
    user_id = int(get_jwt_identity())
    data = request.get_json() or {}

    farm_name = data.get('farm_name', '').strip()
    if not farm_name:
        return jsonify({'error': 'Farm name is required'}), 400

    try:
        farm_area = float(data.get('farm_area', 1.0))
    except (ValueError, TypeError):
        return jsonify({'error': 'Farm area must be a valid number'}), 400

    area_unit = data.get('area_unit', 'Acres')
    soil_type = data.get('soil_type', 'Loamy')
    location = data.get('location', '').strip()

    farm = Farm(
        user_id=user_id,
        farm_name=farm_name,
        farm_area=farm_area,
        area_unit=area_unit,
        soil_type=soil_type,
        location=location
    )
    db.session.add(farm)
    db.session.commit()

    return jsonify({
        'message': 'Farm profile registered successfully',
        'farm': farm.to_dict()
    }), 201

@farms_bp.route('/<int:farm_id>', methods=['PUT'])
@jwt_required()
def update_farm(farm_id):
    user_id = int(get_jwt_identity())
    farm = Farm.query.filter_by(id=farm_id, user_id=user_id).first()
    if not farm:
        return jsonify({'error': 'Farm record not found'}), 404

    data = request.get_json() or {}
    if 'farm_name' in data and data['farm_name'].strip():
        farm.farm_name = data['farm_name'].strip()
    if 'farm_area' in data:
        try:
            farm.farm_area = float(data['farm_area'])
        except (ValueError, TypeError):
            pass
    if 'area_unit' in data:
        farm.area_unit = data['area_unit']
    if 'soil_type' in data:
        farm.soil_type = data['soil_type']
    if 'location' in data:
        farm.location = data['location'].strip()

    db.session.commit()
    return jsonify({
        'message': 'Farm updated successfully',
        'farm': farm.to_dict()
    }), 200

@farms_bp.route('/<int:farm_id>', methods=['DELETE'])
@jwt_required()
def delete_farm(farm_id):
    user_id = int(get_jwt_identity())
    farm = Farm.query.filter_by(id=farm_id, user_id=user_id).first()
    if not farm:
        return jsonify({'error': 'Farm record not found'}), 404

    db.session.delete(farm)
    db.session.commit()
    return jsonify({'message': 'Farm deleted successfully'}), 200
