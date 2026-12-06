from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from datetime import timedelta
from models import db
from models.models import User, Farm

auth_bp = Blueprint('auth', __name__, url_prefix='/api/auth')

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json() or {}

    full_name = data.get('full_name', '').strip()
    email = data.get('email', '').strip().lower()
    password = data.get('password', '')
    confirm_password = data.get('confirm_password', '')
    mobile = data.get('mobile_number', '').strip()
    state = data.get('state', '').strip()
    district = data.get('district', '').strip()
    language = data.get('preferred_language', 'en').strip().lower()
    farm_size = data.get('farm_size')
    farming_exp = data.get('farming_experience', '')
    main_crops = data.get('main_crops_grown', '')

    # Validations
    if not full_name:
        return jsonify({'error': 'Full name is required'}), 400
    if not email or '@' not in email or '.' not in email:
        return jsonify({'error': 'A valid email address is required'}), 400
    if not password or len(password) < 6:
        return jsonify({'error': 'Password must be at least 6 characters long'}), 400
    if confirm_password and password != confirm_password:
        return jsonify({'error': 'Passwords do not match'}), 400

    # Duplicate check
    existing_user = User.query.filter_by(email=email).first()
    if existing_user:
        return jsonify({'error': 'An account with this email address already exists'}), 409

    try:
        user_farm_size = float(farm_size) if farm_size not in [None, ''] else None
    except ValueError:
        user_farm_size = None

    user = User(
        full_name=full_name,
        email=email,
        mobile_number=mobile,
        state=state,
        district=district,
        preferred_language=language if language in ['en', 'te', 'hi'] else 'en',
        role='farmer',
        farm_size=user_farm_size,
        farming_experience=farming_exp,
        main_crops_grown=main_crops
    )
    user.set_password(password)

    db.session.add(user)
    db.session.commit()

    # Automatically create a default Farm record if farm size is provided
    if user_farm_size:
        default_farm = Farm(
            user_id=user.id,
            farm_name=f"{full_name}'s Farm",
            farm_area=user_farm_size,
            area_unit='Acres',
            soil_type='Loamy',
            location=f"{district}, {state}" if district else state
        )
        db.session.add(default_farm)
        db.session.commit()

    # Issue JWT token
    access_token = create_access_token(
        identity=str(user.id),
        expires_delta=timedelta(days=7),
        additional_claims={'role': user.role, 'email': user.email}
    )

    return jsonify({
        'message': 'Registration successful! Welcome to AgriSmart AI.',
        'access_token': access_token,
        'user': user.to_dict()
    }), 201


@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json() or {}
    email = data.get('email', '').strip().lower()
    password = data.get('password', '')

    if not email or not password:
        return jsonify({'error': 'Email and password are required'}), 400

    user = User.query.filter_by(email=email).first()
    if not user or not user.check_password(password):
        return jsonify({'error': 'Invalid email or password'}), 401

    access_token = create_access_token(
        identity=str(user.id),
        expires_delta=timedelta(days=7),
        additional_claims={'role': user.role, 'email': user.email}
    )

    return jsonify({
        'message': f'Welcome back, {user.full_name}!',
        'access_token': access_token,
        'user': user.to_dict()
    }), 200


@auth_bp.route('/me', methods=['GET'])
@jwt_required()
def get_current_user():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404

    return jsonify({'user': user.to_dict()}), 200


@auth_bp.route('/profile', methods=['PUT'])
@jwt_required()
def update_profile():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404

    data = request.get_json() or {}

    if 'full_name' in data and data['full_name'].strip():
        user.full_name = data['full_name'].strip()
    if 'mobile_number' in data:
        user.mobile_number = data['mobile_number'].strip()
    if 'state' in data:
        user.state = data['state'].strip()
    if 'district' in data:
        user.district = data['district'].strip()
    if 'preferred_language' in data and data['preferred_language'] in ['en', 'te', 'hi']:
        user.preferred_language = data['preferred_language']
    if 'farming_experience' in data:
        user.farming_experience = data['farming_experience']
    if 'main_crops_grown' in data:
        user.main_crops_grown = data['main_crops_grown']
    if 'farm_size' in data:
        try:
            user.farm_size = float(data['farm_size'])
        except (ValueError, TypeError):
            pass

    db.session.commit()
    return jsonify({
        'message': 'Profile updated successfully',
        'user': user.to_dict()
    }), 200


@auth_bp.route('/change-password', methods=['PUT'])
@jwt_required()
def change_password():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404

    data = request.get_json() or {}
    old_password = data.get('old_password', '')
    new_password = data.get('new_password', '')

    if not old_password or not new_password:
        return jsonify({'error': 'Both old and new passwords are required'}), 400

    if not user.check_password(old_password):
        return jsonify({'error': 'Current password is incorrect'}), 400

    if len(new_password) < 6:
        return jsonify({'error': 'New password must be at least 6 characters'}), 400

    user.set_password(new_password)
    db.session.commit()

    return jsonify({'message': 'Password successfully changed! Please use your new password next time.'}), 200

