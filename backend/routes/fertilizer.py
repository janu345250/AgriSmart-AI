from flask import Blueprint, request, jsonify
from ml.fertilizer_advisor import recommend_fertilizer

fertilizer_bp = Blueprint('fertilizer', __name__, url_prefix='/api/fertilizer')

@fertilizer_bp.route('/recommend', methods=['POST'])
def get_fertilizer_advisory():
    data = request.get_json() or {}

    crop = data.get('crop', '').strip()
    growth_stage = data.get('growth_stage', 'General Maintenance')
    soil_type = data.get('soil_type', 'Loamy')
    area_unit = data.get('area_unit', 'Acres')

    if not crop:
        return jsonify({'error': 'Please select or specify a crop name'}), 400

    try:
        n = float(data.get('nitrogen', 50))
        p = float(data.get('phosphorus', 30))
        k = float(data.get('potassium', 40))
        farm_area = float(data.get('farm_area', 1.0))
    except (ValueError, TypeError):
        return jsonify({'error': 'Nutrient levels and farm area must be numeric'}), 400

    advisory = recommend_fertilizer(
        crop_name=crop,
        growth_stage=growth_stage,
        n_soil=n,
        p_soil=p,
        k_soil=k,
        farm_area=farm_area,
        area_unit=area_unit,
        soil_type=soil_type
    )

    return jsonify({
        'status': 'success',
        'advisory': advisory
    }), 200
