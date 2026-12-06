import json
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity, verify_jwt_in_request
from models import db
from models.models import SoilReport

soil_bp = Blueprint('soil', __name__, url_prefix='/api/soil')

def evaluate_soil_health(n, p, k, ph, ec=None, oc=None, soil_type='Loamy'):
    # pH Interpretation
    if ph < 5.5:
        ph_status = 'Strongly Acidic'
        ph_color = 'red'
        ph_advice = 'Soil is strongly acidic. Apply agricultural limestone (calcium carbonate) or dolomite to raise pH and reduce aluminium toxicity.'
    elif 5.5 <= ph < 6.5:
        ph_status = 'Slightly Acidic'
        ph_color = 'amber'
        ph_advice = 'Slightly acidic. Favorable for most horticultural crops (tea, coffee, potatoes, watermelon). Minor liming may benefit legumes.'
    elif 6.5 <= ph <= 7.5:
        ph_status = 'Neutral (Optimal)'
        ph_color = 'green'
        ph_advice = 'Ideal neutral pH. Maximizes bioavailability of both macro-nutrients (N, P, K) and micro-nutrients (Fe, Zn, Mn).'
    elif 7.5 < ph <= 8.5:
        ph_status = 'Moderately Alkaline'
        ph_color = 'amber'
        ph_advice = 'Moderately alkaline (calcareous). Phosphorus and Zinc fixation may occur. Apply elemental sulfur or farmyard manure.'
    else:
        ph_status = 'Strongly Alkaline / Sodic'
        ph_color = 'red'
        ph_advice = 'Alkaline/sodic condition. High sodium hazard. Apply agricultural gypsum (calcium sulfate) followed by heavy irrigation flushing.'

    # Nitrogen
    if n < 280:
        n_status = 'Low'
        n_advice = 'Deficient nitrogen. Incorporate legumes (green gram/cowpea), well-rotted manure, or split-dose urea.'
    elif 280 <= n <= 560:
        n_status = 'Medium (Sufficient)'
        n_advice = 'Adequate available nitrogen for standard vegetative development.'
    else:
        n_status = 'High (Surplus)'
        n_advice = 'Excess nitrogen. Cut back urea application to prevent excessive vegetative growth and lodging.'

    # Phosphorus
    if p < 23:
        p_status = 'Low'
        p_advice = 'Deficient phosphorus. Apply Single Super Phosphate (SSP) or DAP banded 4-5 cm below seed level.'
    elif 23 <= p <= 56:
        p_status = 'Medium'
        p_advice = 'Satisfactory phosphorus levels for healthy root establishment.'
    else:
        p_status = 'High'
        p_advice = 'Surplus phosphorus. Reduce phosphate fertilizers to avoid zinc deficiency.'

    # Potassium
    if k < 145:
        k_status = 'Low'
        k_advice = 'Deficient potassium. Apply Muriate of Potash (MOP) to boost plant disease resistance and water regulation.'
    elif 145 <= k <= 335:
        k_status = 'Medium'
        k_advice = 'Normal potassium availability supporting strong cell walls.'
    else:
        k_status = 'High'
        k_advice = 'High potassium reserves. Sufficient for heavy feeders like banana and sugarcane.'

    # Overall Soil Health Score (0 - 100)
    score = 100
    if n_status != 'Medium (Sufficient)': score -= 12
    if p_status != 'Medium': score -= 12
    if k_status != 'Medium': score -= 12
    if ph_status != 'Neutral (Optimal)': score -= 15
    if oc and oc < 0.5: score -= 10
    score = max(35, min(100, score))

    suitable_crops = []
    if ph >= 6.0 and ph <= 8.0:
        suitable_crops.extend(['Rice', 'Wheat', 'Maize', 'Cotton', 'Chickpea', 'Tomato'])
    elif ph < 6.0:
        suitable_crops.extend(['Potato', 'Tea', 'Watermelon', 'Sweet Potato', 'Pineapple'])
    else:
        suitable_crops.extend(['Barley', 'Sugarbeet', 'Cotton', 'Mustard'])

    suggestions = [
        f"Soil pH is {ph} ({ph_status}). {ph_advice}",
        f"Available Nitrogen is {n} kg/ha ({n_status}). {n_advice}",
        f"Available Phosphorus is {p} kg/ha ({p_status}). {p_advice}",
        f"Available Potassium is {k} kg/ha ({k_status}). {k_advice}",
        "Regular addition of organic compost improves cation exchange capacity and moisture conservation."
    ]

    return {
        'overall_score': score,
        'ph_analysis': {'value': ph, 'status': ph_status, 'advice': ph_advice, 'color': ph_color},
        'nitrogen_analysis': {'value': n, 'status': n_status, 'advice': n_advice},
        'phosphorus_analysis': {'value': p, 'status': p_status, 'advice': p_advice},
        'potassium_analysis': {'value': k, 'status': k_status, 'advice': k_advice},
        'suitable_crops': suitable_crops,
        'suggestions': suggestions
    }

@soil_bp.route('/analyze', methods=['POST'])
def analyze_soil():
    data = request.get_json() or {}

    try:
        n = float(data.get('nitrogen', 0))
        p = float(data.get('phosphorus', 0))
        k = float(data.get('potassium', 0))
        ph = float(data.get('soil_ph', 7.0))
        ec = float(data['electrical_conductivity']) if data.get('electrical_conductivity') not in [None, ''] else None
        oc = float(data['organic_carbon']) if data.get('organic_carbon') not in [None, ''] else None
        soil_type = data.get('soil_type', 'Loamy')
        location = data.get('location', '')
    except (ValueError, TypeError):
        return jsonify({'error': 'Nutrient and pH inputs must be valid numeric values'}), 400

    if not (0 <= n <= 1000) or not (0 <= p <= 1000) or not (0 <= k <= 1000) or not (2.0 <= ph <= 14.0):
        return jsonify({'error': 'Input measurements exceed realistic agricultural limits'}), 400

    analysis = evaluate_soil_health(n=n, p=p, k=k, ph=ph, ec=ec, oc=oc, soil_type=soil_type)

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

            additional = {
                'soil_type': soil_type,
                'electrical_conductivity': ec,
                'organic_carbon': oc,
                'location': location
            }

            report = SoilReport(
                user_id=user_id,
                farm_id=farm_id,
                nitrogen=n,
                phosphorus=p,
                potassium=k,
                soil_ph=ph,
                additional_measurements=json.dumps(additional),
                analysis_result=json.dumps(analysis)
            )
            db.session.add(report)
            db.session.commit()
            saved_id = report.id
    except Exception as e:
        print(f"Soil analysis DB save note: {e}")

    return jsonify({
        'status': 'success',
        'saved_id': saved_id,
        'report': {
            'inputs': {'nitrogen': n, 'phosphorus': p, 'potassium': k, 'soil_ph': ph, 'soil_type': soil_type, 'ec': ec, 'oc': oc},
            'analysis': analysis
        }
    }), 200

@soil_bp.route('/history', methods=['GET'])
@jwt_required()
def get_soil_history():
    user_id = int(get_jwt_identity())
    records = SoilReport.query.filter_by(user_id=user_id).order_by(SoilReport.created_at.desc()).all()
    return jsonify({
        'count': len(records),
        'history': [r.to_dict() for r in records]
    }), 200

@soil_bp.route('/history/<int:report_id>', methods=['GET'])
@jwt_required()
def get_soil_report_detail(report_id):
    user_id = int(get_jwt_identity())
    record = SoilReport.query.filter_by(id=report_id, user_id=user_id).first()
    if not record:
        return jsonify({'error': 'Soil report not found'}), 404
    return jsonify({'report': record.to_dict()}), 200
