from flask import Blueprint, request, jsonify
from services.weather_service import weather_service

weather_bp = Blueprint('weather', __name__, url_prefix='/api/weather')

@weather_bp.route('/current', methods=['GET'])
def get_current_weather():
    location = request.args.get('location', 'Guntur').strip()
    data = weather_service.get_weather(location)
    return jsonify(data), 200

@weather_bp.route('/forecast', methods=['GET'])
def get_weather_forecast():
    location = request.args.get('location', 'Guntur').strip()
    data = weather_service.get_weather(location)
    return jsonify({
        'location': data.get('location'),
        'coordinates': data.get('coordinates'),
        'forecast': data.get('forecast', []),
        'advisories': data.get('advisories', []),
        'last_updated': data.get('last_updated')
    }), 200
