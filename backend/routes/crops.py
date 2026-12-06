import json
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity, verify_jwt_in_request
from models import db
from models.models import CropRecommendation, Farm
from ml.crop_recommender import recommender

crops_bp = Blueprint('crops', __name__, url_prefix='/api/crops')

@crops_bp.route('/recommend', methods=['POST'])
def recommend_crop():
    data = request.get_json() or {}

    try:
        n = float(data.get('nitrogen', 0))
        p = float(data.get('phosphorus', 0))
        k = float(data.get('potassium', 0))
        ph = float(data.get('soil_ph', 7.0))
        temp = float(data.get('temperature', 25.0))
        humidity = float(data.get('humidity', 70.0))
        rainfall = float(data.get('rainfall', 100.0))
    except (ValueError, TypeError):
        return jsonify({'error': 'All nutrient and weather inputs must be valid numbers'}), 400

    # Range validations
    if not (0 <= n <= 300):
        return jsonify({'error': 'Nitrogen (N) must be between 0 and 300 kg/ha'}), 400
    if not (0 <= p <= 300):
        return jsonify({'error': 'Phosphorus (P) must be between 0 and 300 kg/ha'}), 400
    if not (0 <= k <= 350):
        return jsonify({'error': 'Potassium (K) must be between 0 and 350 kg/ha'}), 400
    if not (3.0 <= ph <= 11.0):
        return jsonify({'error': 'Soil pH must be between 3.0 and 11.0'}), 400
    if not (-10.0 <= temp <= 55.0):
        return jsonify({'error': 'Temperature must be between -10°C and 55°C'}), 400
    if not (0 <= humidity <= 100):
        return jsonify({'error': 'Humidity must be between 0% and 100%'}), 400
    if not (0 <= rainfall <= 1000):
        return jsonify({'error': 'Rainfall must be between 0 mm and 1000 mm'}), 400

    prediction_result = recommender.predict(
        n=n, p=p, k=k,
        temperature=temp,
        humidity=humidity,
        ph=ph,
        rainfall=rainfall,
        top_k=3
    )

    # If the user is logged in, optionally persist the recommendation
    saved_id = None
    try:
        verify_jwt_in_request(optional=True)
        user_identity = get_jwt_identity()
        if user_identity:
            user_id = int(user_identity)
            farm_id = data.get('farm_id')
            if farm_id:
                try:
                    farm_id = int(farm_id)
                except ValueError:
                    farm_id = None

            rec_record = CropRecommendation(
                user_id=user_id,
                farm_id=farm_id,
                nitrogen=n,
                phosphorus=p,
                potassium=k,
                soil_ph=ph,
                temperature=temp,
                humidity=humidity,
                rainfall=rainfall,
                recommended_crops=json.dumps(prediction_result['recommendations']),
                model_version=prediction_result['model_version']
            )
            db.session.add(rec_record)
            db.session.commit()
            saved_id = rec_record.id
    except Exception as e:
        print(f"Note: Recommendation not saved to DB: {e}")

    return jsonify({
        'status': 'success',
        'saved_id': saved_id,
        'results': prediction_result
    }), 200


@crops_bp.route('/history', methods=['GET'])
@jwt_required()
def get_recommendation_history():
    user_id = int(get_jwt_identity())
    records = CropRecommendation.query.filter_by(user_id=user_id).order_by(CropRecommendation.created_at.desc()).all()
    return jsonify({
        'count': len(records),
        'history': [r.to_dict() for r in records]
    }), 200


@crops_bp.route('/history/<int:rec_id>', methods=['GET'])
@jwt_required()
def get_recommendation_detail(rec_id):
    user_id = int(get_jwt_identity())
    record = CropRecommendation.query.filter_by(id=rec_id, user_id=user_id).first()
    if not record:
        return jsonify({'error': 'Crop recommendation record not found'}), 404
    return jsonify({'recommendation': record.to_dict()}), 200


@crops_bp.route('/history/<int:rec_id>', methods=['DELETE'])
@jwt_required()
def delete_recommendation(rec_id):
    user_id = int(get_jwt_identity())
    record = CropRecommendation.query.filter_by(id=rec_id, user_id=user_id).first()
    if not record:
        return jsonify({'error': 'Crop recommendation record not found'}), 404

    db.session.delete(record)
    db.session.commit()
    return jsonify({'message': 'Record deleted successfully'}), 200
