import json
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity, verify_jwt_in_request
from models import db
from models.models import IrrigationRecord

irrigation_bp = Blueprint('irrigation_bp', __name__, url_prefix='/api/irrigation')

# Crop water requirement coefficient (ETc in mm/day baseline) and critical moisture threshold
CROP_WATER_DATA = {
    'Rice / Paddy': {'etc_mm': 7.5, 'min_moisture': 70, 'optimal_moisture': 85, 'max_dry_days': 2, 'preferred_irrigation': 'Controllable Basin / Alternate Wetting and Drying (AWD)'},
    'Wheat': {'etc_mm': 4.5, 'min_moisture': 45, 'optimal_moisture': 65, 'max_dry_days': 6, 'preferred_irrigation': 'Border Strip / Micro-Sprinkler at Crown Root Initiation'},
    'Cotton': {'etc_mm': 5.5, 'min_moisture': 40, 'optimal_moisture': 60, 'max_dry_days': 7, 'preferred_irrigation': 'Drip Irrigation with fertigation (40% water saving)'},
    'Maize (Corn)': {'etc_mm': 5.0, 'min_moisture': 45, 'optimal_moisture': 65, 'max_dry_days': 5, 'preferred_irrigation': 'Furrow / Rain-gun Sprinkler'},
    'Sugarcane': {'etc_mm': 6.8, 'min_moisture': 60, 'optimal_moisture': 80, 'max_dry_days': 4, 'preferred_irrigation': 'Subsurface Drip Irrigation (SDI)'},
    'Soybean': {'etc_mm': 4.2, 'min_moisture': 40, 'optimal_moisture': 60, 'max_dry_days': 8, 'preferred_irrigation': 'Broad-bed Furrow (BBF) or Sprinkler'},
    'Tomato / Vegetables': {'etc_mm': 4.8, 'min_moisture': 55, 'optimal_moisture': 75, 'max_dry_days': 3, 'preferred_irrigation': 'Inline Pressure Compensating Drip Emitters with plastic mulch'},
    'Chilli / Pepper': {'etc_mm': 4.6, 'min_moisture': 50, 'optimal_moisture': 70, 'max_dry_days': 4, 'preferred_irrigation': 'Drip Irrigation with Venturi fertigation'},
    'Groundnut': {'etc_mm': 4.0, 'min_moisture': 40, 'optimal_moisture': 60, 'max_dry_days': 7, 'preferred_irrigation': 'Micro-Sprinkler / Furrow at pegging stage'},
    'Pulses (Redgram / Chickpea)': {'etc_mm': 3.2, 'min_moisture': 35, 'optimal_moisture': 55, 'max_dry_days': 10, 'preferred_irrigation': 'Protective light furrow or portable sprinkler'}
}

SOIL_WATER_RETENTION = {
    'Clayey': {'capacity_factor': 1.3, 'drainage_rate': 'Slow', 'note': 'High water holding capacity. Risk of waterlogging if over-irrigated.'},
    'Black Soil': {'capacity_factor': 1.25, 'drainage_rate': 'Moderate-Slow', 'note': 'Rich in montmorillonite clay. Retains moisture for extended duration.'},
    'Loamy': {'capacity_factor': 1.0, 'drainage_rate': 'Ideal', 'note': 'Ideal pore space and balanced drainage. Perfect for uniform root aeration.'},
    'Alluvial Soil': {'capacity_factor': 1.05, 'drainage_rate': 'Well-draining', 'note': 'Fertile river silt with optimal water uptake characteristics.'},
    'Red Soil': {'capacity_factor': 0.85, 'drainage_rate': 'Fast', 'note': 'Moderate moisture holding. Requires frequent light irrigations.'},
    'Sandy': {'capacity_factor': 0.65, 'drainage_rate': 'Very Rapid', 'note': 'Low moisture retention. Drip irrigation at short intervals is essential.'}
}

@irrigation_bp.route('/calculate', methods=['POST'])
def calculate_irrigation():
    """
    Calculate dynamic irrigation requirement, water volume, frequency and alerts
    Accepts: { crop_name, soil_type, soil_moisture, temperature, rainfall_forecast_mm, land_area_acres }
    """
    data = request.get_json() or {}

    crop_name = data.get('crop_name', 'Rice / Paddy')
    soil_type = data.get('soil_type', 'Loamy')
    
    try:
        soil_moisture = float(data.get('soil_moisture', 45.0))
        temperature = float(data.get('temperature', 28.0))
        rainfall_forecast_mm = float(data.get('rainfall_forecast_mm', 0.0))
        land_area_acres = float(data.get('land_area_acres', 1.0))
    except (ValueError, TypeError):
        return jsonify({'error': 'Invalid numerical inputs'}), 400

    crop_profile = CROP_WATER_DATA.get(crop_name, CROP_WATER_DATA['Rice / Paddy'])
    soil_profile = SOIL_WATER_RETENTION.get(soil_type, SOIL_WATER_RETENTION['Loamy'])

    # Determine Irrigation Need
    optimal_m = crop_profile['optimal_moisture']
    min_m = crop_profile['min_moisture']

    alerts = []
    recommended_methods = [
        crop_profile['preferred_irrigation'],
        "Schedule irrigation during early morning (6:00 AM - 9:00 AM) or late afternoon to minimize evapo-transpiration loss.",
        "Use organic straw mulch or silver-black plastic mulch across plant beds to conserve 25% - 35% soil moisture."
    ]

    # Effective deficit calculation
    moisture_deficit_pct = max(0.0, optimal_m - soil_moisture)
    
    # Net water volume calculation:
    # 1 acre = 4046.86 m2. 1 mm rain/water over 1 m2 = 1 liter.
    # Evapotranspiration scaled by temperature index: (T / 25)
    temp_factor = max(0.7, temperature / 25.0)
    adjusted_etc_mm = crop_profile['etc_mm'] * temp_factor

    # Account for rainfall credit (effective rainfall ~ 75%)
    net_rain_credit = max(0.0, rainfall_forecast_mm * 0.75)

    if rainfall_forecast_mm > 15.0:
        irrigation_need = "Postpone Irrigation"
        suggested_frequency = "Rainfall predicted within 24-48 hours. Postpone irrigation to prevent waterlogging and fertilizer leaching."
        water_volume_liters = 0.0
        alerts.append(f"Significant precipitation forecast ({rainfall_forecast_mm} mm). Ensure field drainage ditches are unblocked.")
    elif soil_moisture < min_m:
        irrigation_need = "Critical Need"
        suggested_frequency = "Immediate irrigation required today (within next 12 hours)."
        water_volume_liters = round((adjusted_etc_mm * 4047 * land_area_acres * 1.8) / soil_profile['capacity_factor'], 1)
        alerts.append("Soil moisture is below the wilting tolerance point! Immediate root hydration required to avert yield penalty.")
    elif soil_moisture < optimal_m:
        irrigation_need = "Moderate Need"
        suggested_frequency = f"Irrigate every {max(2, int(crop_profile['max_dry_days'] * 0.6))} days with controlled discharge."
        water_volume_liters = round((adjusted_etc_mm * 4047 * land_area_acres * 1.1) / soil_profile['capacity_factor'], 1)
        alerts.append("Optimal soil moisture will decline in 24-36 hours at current temperature. Plan next irrigation cycle.")
    else:
        irrigation_need = "Sufficient Moisture"
        suggested_frequency = f"Re-inspect soil moisture in {crop_profile['max_dry_days']} days. No immediate pumping required."
        water_volume_liters = 0.0
        alerts.append("Soil moisture is in the optimal vegetative comfort zone. Additional watering may cause anaerobic root stress.")

    # Water-saving methods
    water_saving_tips = [
        "Install tensiometers or soil moisture probes at 15cm and 30cm depth for scientific scheduling.",
        "Adopt alternate wetting and drying (AWD) for paddy to achieve up to 30% water savings without yield drop.",
        "Implement fertigation injectors to deliver liquid biofertilizers directly into root zone with irrigation stream.",
        soil_profile['note']
    ]

    result = {
        'success': True,
        'crop_name': crop_name,
        'soil_type': soil_type,
        'soil_moisture': soil_moisture,
        'temperature': temperature,
        'rainfall_forecast_mm': rainfall_forecast_mm,
        'land_area_acres': land_area_acres,
        'irrigation_need': irrigation_need,
        'suggested_frequency': suggested_frequency,
        'water_volume_liters': water_volume_liters,
        'recommended_methods': recommended_methods,
        'water_saving_tips': water_saving_tips,
        'soil_drainage': soil_profile['drainage_rate'],
        'alerts': alerts
    }

    # Record history if logged in
    try:
        verify_jwt_in_request(optional=True)
        user_identity = get_jwt_identity()
        if user_identity:
            record = IrrigationRecord(
                user_id=int(user_identity),
                crop_name=crop_name,
                soil_type=soil_type,
                soil_moisture=soil_moisture,
                temperature=temperature,
                rainfall_forecast_mm=rainfall_forecast_mm,
                land_area_acres=land_area_acres,
                irrigation_need=irrigation_need,
                suggested_frequency=suggested_frequency,
                water_volume_liters=water_volume_liters,
                recommended_methods=json.dumps(recommended_methods),
                alerts=json.dumps(alerts)
            )
            db.session.add(record)
            db.session.commit()
            result['record_id'] = record.id
    except Exception:
        db.session.rollback()

    return jsonify(result)

@irrigation_bp.route('/history', methods=['GET'])
@jwt_required()
def get_irrigation_history():
    user_id = get_jwt_identity()
    records = IrrigationRecord.query.filter_by(user_id=int(user_id)).order_by(IrrigationRecord.created_at.desc()).limit(20).all()
    return jsonify({
        'success': True,
        'records': [r.to_dict() for r in records]
    })
