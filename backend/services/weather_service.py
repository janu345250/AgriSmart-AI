import os
import requests
from datetime import datetime

# Open-Meteo weather code interpretations
WMO_WEATHER_CODES = {
    0: {'desc': 'Clear sky', 'icon': 'Sun'},
    1: {'desc': 'Mainly clear', 'icon': 'Sun'},
    2: {'desc': 'Partly cloudy', 'icon': 'CloudSun'},
    3: {'desc': 'Overcast', 'icon': 'Cloud'},
    45: {'desc': 'Foggy conditions', 'icon': 'CloudFog'},
    48: {'desc': 'Depositing rime fog', 'icon': 'CloudFog'},
    51: {'desc': 'Light drizzle', 'icon': 'CloudDrizzle'},
    53: {'desc': 'Moderate drizzle', 'icon': 'CloudDrizzle'},
    55: {'desc': 'Dense drizzle', 'icon': 'CloudDrizzle'},
    61: {'desc': 'Slight rain', 'icon': 'CloudRain'},
    63: {'desc': 'Moderate rain', 'icon': 'CloudRain'},
    65: {'desc': 'Heavy rainfall', 'icon': 'CloudRain'},
    71: {'desc': 'Slight snow fall', 'icon': 'Snowflake'},
    73: {'desc': 'Moderate snow fall', 'icon': 'Snowflake'},
    75: {'desc': 'Heavy snow fall', 'icon': 'Snowflake'},
    80: {'desc': 'Slight rain showers', 'icon': 'CloudRain'},
    81: {'desc': 'Moderate rain showers', 'icon': 'CloudRain'},
    82: {'desc': 'Violent rain showers', 'icon': 'CloudLightning'},
    95: {'desc': 'Thunderstorm', 'icon': 'CloudLightning'},
    96: {'desc': 'Thunderstorm with slight hail', 'icon': 'CloudLightning'},
    99: {'desc': 'Thunderstorm with heavy hail', 'icon': 'CloudLightning'},
}

# Pre-mapped major agricultural districts (for instantaneous fallback or offline-first lookup)
DISTRICT_COORDINATES = {
    'guntur': {'lat': 16.3067, 'lon': 80.4365, 'name': 'Guntur, Andhra Pradesh'},
    'warangal': {'lat': 17.9689, 'lon': 79.5941, 'name': 'Warangal, Telangana'},
    'kurnool': {'lat': 15.8281, 'lon': 78.0373, 'name': 'Kurnool, Andhra Pradesh'},
    'nashik': {'lat': 19.9975, 'lon': 73.7898, 'name': 'Nashik, Maharashtra'},
    'ludhiana': {'lat': 30.9010, 'lon': 75.8573, 'name': 'Ludhiana, Punjab'},
    'karnal': {'lat': 29.6857, 'lon': 76.9905, 'name': 'Karnal, Haryana'},
    'pune': {'lat': 18.5204, 'lon': 73.8567, 'name': 'Pune, Maharashtra'},
    'coimbatore': {'lat': 11.0168, 'lon': 76.9558, 'name': 'Coimbatore, Tamil Nadu'},
    'varanasi': {'lat': 25.3176, 'lon': 82.9739, 'name': 'Varanasi, Uttar Pradesh'},
    'patna': {'lat': 25.5941, 'lon': 85.1376, 'name': 'Patna, Bihar'},
    'hyderabad': {'lat': 17.3850, 'lon': 78.4867, 'name': 'Hyderabad, Telangana'},
    'vijayawada': {'lat': 16.5062, 'lon': 80.6480, 'name': 'Vijayawada, Andhra Pradesh'},
    'bengaluru': {'lat': 12.9716, 'lon': 77.5946, 'name': 'Bengaluru, Karnataka'},
    'delhi': {'lat': 28.6139, 'lon': 77.2090, 'name': 'Delhi NCR'}
}

class WeatherService:
    def geocode_location(self, query):
        """Geocodes a district/city name into latitude and longitude"""
        clean_query = query.lower().strip()
        if clean_query in DISTRICT_COORDINATES:
            item = DISTRICT_COORDINATES[clean_query]
            return item['lat'], item['lon'], item['name']

        # Query Open-Meteo Geocoding API
        try:
            url = f"https://geocoding-api.open-meteo.com/v1/search?name={requests.utils.quote(query)}&count=1&language=en&format=json"
            resp = requests.get(url, timeout=5)
            if resp.status_code == 200:
                data = resp.json()
                if data.get('results'):
                    res = data['results'][0]
                    name = f"{res.get('name')}, {res.get('admin1', '')} ({res.get('country_code', '')})"
                    return float(res['latitude']), float(res['longitude']), name
        except Exception as e:
            print(f"Geocoding error: {e}")

        # Default fallback: Guntur (Agricultural Hub)
        item = DISTRICT_COORDINATES['guntur']
        return item['lat'], item['lon'], item['name']

    def generate_farming_advisories(self, current_temp, humidity, rain_sum_next_3_days, max_wind):
        advisories = []

        # 1. Irrigation Advisory
        if rain_sum_next_3_days > 15.0:
            advisories.append({
                'category': 'Irrigation',
                'severity': 'warning',
                'title': 'Postpone Field Irrigation',
                'text': f"Substantial rainfall ({rain_sum_next_3_days:.1f} mm) predicted in the next 3 days. Hold irrigation to conserve water and prevent root hypoxia."
            })
        elif rain_sum_next_3_days < 2.0 and current_temp > 32.0:
            advisories.append({
                'category': 'Irrigation',
                'severity': 'info',
                'title': 'Scheduled Irrigation Recommended',
                'text': "Dry conditions and elevated temperatures observed. Provide light evening irrigation to replenish root zone moisture."
            })
        else:
            advisories.append({
                'category': 'Irrigation',
                'severity': 'normal',
                'title': 'Normal Moisture Balance',
                'text': "Soil evaporation rates are moderate. Maintain regular crop irrigation schedules."
            })

        # 2. Pesticide / Spraying Advisory
        if max_wind > 16.0:
            advisories.append({
                'category': 'Spraying',
                'severity': 'danger',
                'title': 'Avoid Chemical Spraying',
                'text': f"High wind velocity ({max_wind:.1f} km/h) causes severe chemical drift and uneven droplet deposit. Postpone foliar spraying."
            })
        elif humidity > 85.0 and current_temp < 28.0:
            advisories.append({
                'category': 'Pest & Disease Alert',
                'severity': 'warning',
                'title': 'High Fungal Disease Risk',
                'text': "High humidity (>85%) and moderate warmth create ideal conditions for blast, mildew, and blight spores. Scout crops closely."
            })
        else:
            advisories.append({
                'category': 'Spraying',
                'severity': 'success',
                'title': 'Optimal Spray Window',
                'text': "Favorable calm wind and humidity. Early morning (7 AM - 10 AM) is recommended for nutrient foliar or protective sprays."
            })

        # 3. Heat & Cold Stress
        if current_temp > 38.0:
            advisories.append({
                'category': 'Temperature',
                'severity': 'danger',
                'title': 'Severe Heatwave Stress',
                'text': "Intense daytime heat can cause pollen sterility and flower dropping. Apply mulching to keep root rhizosphere cool."
            })
        elif current_temp < 10.0:
            advisories.append({
                'category': 'Temperature',
                'severity': 'warning',
                'title': 'Cold / Frost Advisory',
                'text': "Low night temperatures detected. Give light night furrow irrigation to raise microclimate canopy temperature."
            })

        return advisories

    def get_weather(self, location_query='Guntur'):
        lat, lon, place_name = self.geocode_location(location_query)

        try:
            url = (
                f"https://api.open-meteo.com/v1/forecast?"
                f"latitude={lat}&longitude={lon}&current_weather=true&"
                f"hourly=relative_humidity_2m,precipitation_probability,temperature_2m&"
                f"daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max&"
                f"timezone=auto"
            )
            resp = requests.get(url, timeout=6)
            if resp.status_code == 200:
                data = resp.json()
                current = data.get('current_weather', {})
                daily = data.get('daily', {})
                hourly = data.get('hourly', {})

                current_code = current.get('weathercode', 0)
                code_meta = WMO_WEATHER_CODES.get(current_code, {'desc': 'Partly cloudy', 'icon': 'CloudSun'})

                # Approximate current humidity from hourly
                current_humidity = 65.0
                if hourly.get('relative_humidity_2m'):
                    current_humidity = float(hourly['relative_humidity_2m'][0])

                # 7-day forecast format
                forecast = []
                rain_next_3_days = 0.0
                if daily.get('time'):
                    for i in range(min(7, len(daily['time']))):
                        rain = float(daily['precipitation_sum'][i]) if daily.get('precipitation_sum') else 0.0
                        if i < 3:
                            rain_next_3_days += rain

                        w_code = daily['weather_code'][i] if daily.get('weather_code') else 0
                        day_meta = WMO_WEATHER_CODES.get(w_code, {'desc': 'Partly cloudy', 'icon': 'CloudSun'})

                        forecast.append({
                            'date': daily['time'][i],
                            'day': datetime.strptime(daily['time'][i], '%Y-%m-%d').strftime('%a'),
                            'max_temp': round(daily['temperature_2m_max'][i], 1),
                            'min_temp': round(daily['temperature_2m_min'][i], 1),
                            'rainfall_mm': round(rain, 1),
                            'wind_max_kmh': round(daily['wind_speed_10m_max'][i], 1) if daily.get('wind_speed_10m_max') else 0.0,
                            'condition': day_meta['desc'],
                            'icon': day_meta['icon']
                        })

                advisories = self.generate_farming_advisories(
                    current_temp=current.get('temperature', 28.0),
                    humidity=current_humidity,
                    rain_sum_next_3_days=rain_next_3_days,
                    max_wind=current.get('windspeed', 10.0)
                )

                return {
                    'location': place_name,
                    'coordinates': {'latitude': lat, 'longitude': lon},
                    'temperature': current.get('temperature', 28.0),
                    'wind_speed': current.get('windspeed', 10.0),
                    'wind_direction': current.get('winddirection', 0),
                    'weather_code': current_code,
                    'condition': code_meta['desc'],
                    'icon': code_meta['icon'],
                    'humidity': current_humidity,
                    'forecast': forecast,
                    'advisories': advisories,
                    'last_updated': datetime.now().strftime('%Y-%m-%d %I:%M %p'),
                    'is_live': True
                }
        except Exception as e:
            print(f"Weather API error: {e}")

        # Fallback realistic weather data if internet or API times out
        return {
            'location': place_name,
            'coordinates': {'latitude': lat, 'longitude': lon},
            'temperature': 29.5,
            'wind_speed': 11.2,
            'wind_direction': 180,
            'weather_code': 1,
            'condition': 'Mainly Clear (Cached/Offline)',
            'icon': 'Sun',
            'humidity': 64.0,
            'forecast': [
                {'date': '2026-10-18', 'day': 'Sun', 'max_temp': 31.0, 'min_temp': 22.0, 'rainfall_mm': 0.0, 'condition': 'Clear', 'icon': 'Sun'},
                {'date': '2026-10-19', 'day': 'Mon', 'max_temp': 32.0, 'min_temp': 23.0, 'rainfall_mm': 0.0, 'condition': 'Sunny', 'icon': 'Sun'},
                {'date': '2026-10-20', 'day': 'Tue', 'max_temp': 30.5, 'min_temp': 22.5, 'rainfall_mm': 2.5, 'condition': 'Light drizzle', 'icon': 'CloudDrizzle'},
                {'date': '2026-10-21', 'day': 'Wed', 'max_temp': 29.0, 'min_temp': 21.0, 'rainfall_mm': 12.0, 'condition': 'Slight rain', 'icon': 'CloudRain'},
                {'date': '2026-10-22', 'day': 'Thu', 'max_temp': 28.5, 'min_temp': 20.5, 'rainfall_mm': 4.0, 'condition': 'Overcast', 'icon': 'Cloud'},
                {'date': '2026-10-23', 'day': 'Fri', 'max_temp': 30.0, 'min_temp': 21.5, 'rainfall_mm': 0.0, 'condition': 'Partly cloudy', 'icon': 'CloudSun'},
                {'date': '2026-10-24', 'day': 'Sat', 'max_temp': 31.5, 'min_temp': 22.0, 'rainfall_mm': 0.0, 'condition': 'Clear', 'icon': 'Sun'}
            ],
            'advisories': [
                {'category': 'Irrigation', 'severity': 'normal', 'title': 'Normal Moisture Balance', 'text': 'Weather is stable. Maintain standard drip/furrow schedule.'},
                {'category': 'Spraying', 'severity': 'success', 'title': 'Safe Spraying Window', 'text': 'Mild breeze makes early morning optimal for foliar sprays.'}
            ],
            'last_updated': datetime.now().strftime('%Y-%m-%d %I:%M %p'),
            'is_live': False
        }

weather_service = WeatherService()
