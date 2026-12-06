import os
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import accuracy_score, classification_report
import joblib

MODEL_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_FILE = os.path.join(MODEL_DIR, 'crop_model.joblib')
ENCODER_FILE = os.path.join(MODEL_DIR, 'label_encoder.joblib')
METRICS_FILE = os.path.join(MODEL_DIR, 'model_metrics.joblib')

# Benchmark Agronomic Dataset Profiles for 22 crops (based on Indian ICAR & FAO agricultural standards)
# N (kg/ha), P (kg/ha), K (kg/ha), Temp (°C), Humidity (%), pH, Rainfall (mm)
CROP_PROFILES = {
    'rice': {'N': (60, 100), 'P': (35, 60), 'K': (35, 45), 'temp': (20, 27), 'humidity': (80, 85), 'ph': (5.0, 7.5), 'rain': (180, 300)},
    'maize': {'N': (60, 100), 'P': (35, 60), 'K': (15, 25), 'temp': (18, 27), 'humidity': (55, 75), 'ph': (5.5, 7.5), 'rain': (60, 110)},
    'chickpea': {'N': (20, 60), 'P': (55, 80), 'K': (75, 85), 'temp': (17, 22), 'humidity': (14, 20), 'ph': (6.0, 8.0), 'rain': (65, 95)},
    'kidneybeans': {'N': (10, 40), 'P': (55, 80), 'K': (15, 25), 'temp': (15, 25), 'humidity': (18, 25), 'ph': (5.5, 6.0), 'rain': (60, 150)},
    'pigeonpeas': {'N': (10, 40), 'P': (55, 75), 'K': (15, 25), 'temp': (18, 38), 'humidity': (30, 70), 'ph': (5.0, 7.5), 'rain': (90, 200)},
    'mothbeans': {'N': (10, 40), 'P': (35, 60), 'K': (15, 25), 'temp': (24, 32), 'humidity': (40, 65), 'ph': (3.5, 9.9), 'rain': (30, 75)},
    'mungbean': {'N': (10, 40), 'P': (35, 60), 'K': (15, 25), 'temp': (27, 30), 'humidity': (80, 90), 'ph': (6.2, 7.2), 'rain': (36, 60)},
    'blackgram': {'N': (20, 60), 'P': (55, 80), 'K': (15, 25), 'temp': (25, 35), 'humidity': (60, 70), 'ph': (6.5, 7.5), 'rain': (60, 75)},
    'lentil': {'N': (10, 40), 'P': (55, 80), 'K': (15, 25), 'temp': (18, 30), 'humidity': (60, 70), 'ph': (6.0, 7.5), 'rain': (35, 55)},
    'pomegranate': {'N': (15, 45), 'P': (10, 30), 'K': (35, 45), 'temp': (18, 25), 'humidity': (85, 95), 'ph': (5.5, 7.2), 'rain': (100, 115)},
    'banana': {'N': (80, 120), 'P': (70, 95), 'K': (45, 55), 'temp': (25, 30), 'humidity': (75, 85), 'ph': (5.5, 6.5), 'rain': (90, 120)},
    'mango': {'N': (10, 40), 'P': (15, 35), 'K': (25, 35), 'temp': (27, 36), 'humidity': (45, 55), 'ph': (4.5, 7.0), 'rain': (89, 101)},
    'grapes': {'N': (10, 40), 'P': (120, 145), 'K': (195, 205), 'temp': (8, 42), 'humidity': (80, 85), 'ph': (5.5, 6.5), 'rain': (65, 75)},
    'watermelon': {'N': (80, 120), 'P': (5, 30), 'K': (45, 55), 'temp': (24, 27), 'humidity': (80, 90), 'ph': (6.0, 7.0), 'rain': (40, 60)},
    'muskmelon': {'N': (80, 120), 'P': (5, 30), 'K': (45, 55), 'temp': (27, 30), 'humidity': (90, 95), 'ph': (6.0, 6.8), 'rain': (20, 30)},
    'apple': {'N': (10, 40), 'P': (120, 145), 'K': (195, 205), 'temp': (21, 24), 'humidity': (90, 95), 'ph': (5.5, 6.5), 'rain': (100, 125)},
    'orange': {'N': (10, 40), 'P': (5, 30), 'K': (5, 15), 'temp': (10, 35), 'humidity': (90, 95), 'ph': (6.0, 8.0), 'rain': (100, 120)},
    'papaya': {'N': (30, 70), 'P': (45, 70), 'K': (45, 55), 'temp': (23, 44), 'humidity': (90, 95), 'ph': (6.5, 7.0), 'rain': (140, 250)},
    'coconut': {'N': (10, 40), 'P': (5, 30), 'K': (25, 35), 'temp': (25, 29), 'humidity': (94, 99), 'ph': (5.5, 6.5), 'rain': (130, 230)},
    'cotton': {'N': (100, 140), 'P': (35, 60), 'K': (15, 25), 'temp': (22, 26), 'humidity': (75, 85), 'ph': (5.8, 8.0), 'rain': (60, 100)},
    'jute': {'N': (60, 100), 'P': (35, 60), 'K': (35, 45), 'temp': (23, 26), 'humidity': (70, 90), 'ph': (6.0, 7.4), 'rain': (150, 200)},
    'coffee': {'N': (80, 120), 'P': (15, 35), 'K': (25, 35), 'temp': (23, 28), 'humidity': (50, 70), 'ph': (6.0, 7.5), 'rain': (115, 199)}
}

def generate_synthetic_dataset(samples_per_crop=100, random_state=42):
    """Generates standard ICAR/FAO realistic soil-weather-crop data distribution"""
    np.random.seed(random_state)
    data = []
    for crop, profile in CROP_PROFILES.items():
        n = np.random.uniform(profile['N'][0], profile['N'][1], samples_per_crop)
        p = np.random.uniform(profile['P'][0], profile['P'][1], samples_per_crop)
        k = np.random.uniform(profile['K'][0], profile['K'][1], samples_per_crop)
        temp = np.random.uniform(profile['temp'][0], profile['temp'][1], samples_per_crop)
        humidity = np.random.uniform(profile['humidity'][0], profile['humidity'][1], samples_per_crop)
        ph = np.random.uniform(profile['ph'][0], profile['ph'][1], samples_per_crop)
        rain = np.random.uniform(profile['rain'][0], profile['rain'][1], samples_per_crop)

        # Add realistic sensor noise (5%)
        n += np.random.normal(0, 2.0, samples_per_crop)
        p += np.random.normal(0, 1.5, samples_per_crop)
        k += np.random.normal(0, 1.5, samples_per_crop)
        temp += np.random.normal(0, 0.5, samples_per_crop)
        humidity += np.random.normal(0, 1.0, samples_per_crop)
        ph += np.random.normal(0, 0.1, samples_per_crop)
        rain += np.random.normal(0, 3.0, samples_per_crop)

        for i in range(samples_per_crop):
            data.append({
                'N': max(0.0, float(n[i])),
                'P': max(0.0, float(p[i])),
                'K': max(0.0, float(k[i])),
                'temperature': float(temp[i]),
                'humidity': min(100.0, max(5.0, float(humidity[i]))),
                'ph': min(14.0, max(3.0, float(ph[i]))),
                'rainfall': max(0.0, float(rain[i])),
                'label': crop
            })

    df = pd.DataFrame(data)
    csv_path = os.path.join(MODEL_DIR, 'crop_dataset.csv')
    df.to_csv(csv_path, index=False)
    print(f"Dataset generated and saved to {csv_path} with {len(df)} samples across {len(CROP_PROFILES)} crops.")
    return df

def train_and_save():
    csv_path = os.path.join(MODEL_DIR, 'crop_dataset.csv')
    if os.path.exists(csv_path):
        df = pd.read_csv(csv_path)
    else:
        df = generate_synthetic_dataset(samples_per_crop=100)

    features = ['N', 'P', 'K', 'temperature', 'humidity', 'ph', 'rainfall']
    X = df[features]
    y = df['label']

    label_encoder = LabelEncoder()
    y_encoded = label_encoder.fit_transform(y)

    X_train, X_test, y_train, y_test = train_test_split(
        X, y_encoded, test_size=0.2, random_state=42, stratify=y_encoded
    )

    model = RandomForestClassifier(n_estimators=100, max_depth=15, random_state=42, n_jobs=-1)
    model.fit(X_train, y_train)

    y_pred = model.predict(X_test)
    acc = accuracy_score(y_test, y_pred)
    print(f"Trained RandomForest Model. Test Accuracy: {acc * 100:.2f}%")

    # Save artifacts
    joblib.dump(model, MODEL_FILE)
    joblib.dump(label_encoder, ENCODER_FILE)
    joblib.dump({
        'accuracy': float(acc),
        'version': 'v1.0-rf',
        'crops_count': len(label_encoder.classes_),
        'features': features
    }, METRICS_FILE)

    print("Model, encoder, and metrics saved successfully.")
    return model, label_encoder, acc

if __name__ == '__main__':
    train_and_save()
