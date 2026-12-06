from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime, date, timedelta
from models import db
from models.models import FarmingTask, Farm

tasks_bp = Blueprint('tasks', __name__, url_prefix='/api/tasks')

@tasks_bp.route('', methods=['GET'])
@jwt_required()
def get_tasks():
    user_id = int(get_jwt_identity())
    status_filter = request.args.get('status')
    query = FarmingTask.query.filter_by(user_id=user_id)
    if status_filter:
        query = query.filter_by(status=status_filter)

    tasks = query.order_by(FarmingTask.due_date.asc()).all()
    return jsonify({
        'count': len(tasks),
        'tasks': [t.to_dict() for t in tasks]
    }), 200

@tasks_bp.route('', methods=['POST'])
@jwt_required()
def create_task():
    user_id = int(get_jwt_identity())
    data = request.get_json() or {}

    title = data.get('title', '').strip()
    if not title:
        return jsonify({'error': 'Task title is required'}), 400

    due_date_str = data.get('due_date')
    if not due_date_str:
        return jsonify({'error': 'Due date is required'}), 400

    try:
        due_date = datetime.strptime(due_date_str, '%Y-%m-%d').date()
    except ValueError:
        return jsonify({'error': 'Invalid date format (must be YYYY-MM-DD)'}), 400

    farm_id = data.get('farm_id')
    if farm_id:
        try:
            farm_id = int(farm_id)
        except ValueError:
            farm_id = None

    task = FarmingTask(
        user_id=user_id,
        farm_id=farm_id,
        crop=data.get('crop', '').strip(),
        title=title,
        description=data.get('description', '').strip(),
        task_category=data.get('task_category', 'general'),
        priority=data.get('priority', 'medium'),
        due_date=due_date,
        status='pending'
    )
    db.session.add(task)
    db.session.commit()

    return jsonify({
        'message': 'Task created successfully',
        'task': task.to_dict()
    }), 201

@tasks_bp.route('/<int:task_id>', methods=['PUT'])
@jwt_required()
def update_task(task_id):
    user_id = int(get_jwt_identity())
    task = FarmingTask.query.filter_by(id=task_id, user_id=user_id).first()
    if not task:
        return jsonify({'error': 'Task not found'}), 404

    data = request.get_json() or {}
    if 'title' in data and data['title'].strip():
        task.title = data['title'].strip()
    if 'description' in data:
        task.description = data['description'].strip()
    if 'crop' in data:
        task.crop = data['crop'].strip()
    if 'task_category' in data:
        task.task_category = data['task_category']
    if 'priority' in data:
        task.priority = data['priority']
    if 'status' in data:
        task.status = data['status']  # pending, in_progress, completed
    if 'due_date' in data and data['due_date']:
        try:
            task.due_date = datetime.strptime(data['due_date'], '%Y-%m-%d').date()
        except ValueError:
            pass

    db.session.commit()
    return jsonify({
        'message': 'Task updated successfully',
        'task': task.to_dict()
    }), 200

@tasks_bp.route('/<int:task_id>', methods=['DELETE'])
@jwt_required()
def delete_task(task_id):
    user_id = int(get_jwt_identity())
    task = FarmingTask.query.filter_by(id=task_id, user_id=user_id).first()
    if not task:
        return jsonify({'error': 'Task not found'}), 404

    db.session.delete(task)
    db.session.commit()
    return jsonify({'message': 'Task deleted successfully'}), 200

@tasks_bp.route('/generate-schedule', methods=['POST'])
@jwt_required()
def generate_crop_schedule():
    """Generates a smart configurable farming task schedule based on planting date and crop type"""
    user_id = int(get_jwt_identity())
    data = request.get_json() or {}

    crop = data.get('crop', 'Rice').strip().lower()
    planting_date_str = data.get('planting_date')
    farm_id = data.get('farm_id')

    if not planting_date_str:
        return jsonify({'error': 'Planting date is required'}), 400

    try:
        p_date = datetime.strptime(planting_date_str, '%Y-%m-%d').date()
    except ValueError:
        return jsonify({'error': 'Invalid date format (must be YYYY-MM-DD)'}), 400

    # Crop stage intervals in days
    schedules = {
        'rice': [
            {'title': 'Nursery Sowing & Seed Treatment with Trichoderma', 'offset': 0, 'cat': 'seed', 'prio': 'high'},
            {'title': 'Main Field Puddling & Basal Fertilizer (DAP + MOP)', 'offset': 20, 'cat': 'fertilizer', 'prio': 'high'},
            {'title': 'Transplanting Seedlings (2-3 seedlings per hill)', 'offset': 22, 'cat': 'general', 'prio': 'high'},
            {'title': 'First Weeding & Top Dressing (1/3rd Urea)', 'offset': 42, 'cat': 'fertilizer', 'prio': 'medium'},
            {'title': 'Panicle Initiation Inspection & Stem Borer Scout', 'offset': 65, 'cat': 'spray', 'prio': 'high'},
            {'title': 'Final Urea Top Dressing + Potash Boost', 'offset': 75, 'cat': 'fertilizer', 'prio': 'medium'},
            {'title': 'Drain Standing Water 10 Days Before Harvest', 'offset': 110, 'cat': 'irrigation', 'prio': 'high'},
            {'title': 'Paddy Grain Harvesting & Moisture Threshing', 'offset': 120, 'cat': 'harvest', 'prio': 'high'},
        ],
        'maize': [
            {'title': 'Deep Summer Plowing & Furrow Preparation', 'offset': 0, 'cat': 'general', 'prio': 'medium'},
            {'title': 'Seed Sowing with Zinc Sulfate & Basal DAP', 'offset': 5, 'cat': 'seed', 'prio': 'high'},
            {'title': 'Knee-High Stage: Intercultivation & 1st Urea Split', 'offset': 30, 'cat': 'fertilizer', 'prio': 'high'},
            {'title': 'Tasseling Stage: Critical Furrow Irrigation', 'offset': 50, 'cat': 'irrigation', 'prio': 'high'},
            {'title': 'Silking Stage: Fall Armyworm Scouting & Control', 'offset': 60, 'cat': 'spray', 'prio': 'high'},
            {'title': 'Grain Filling Stage: Light Irrigation', 'offset': 75, 'cat': 'irrigation', 'prio': 'medium'},
            {'title': 'Corn Cob Harvesting at Black Layer Maturity', 'offset': 100, 'cat': 'harvest', 'prio': 'high'},
        ],
        'cotton': [
            {'title': 'Soil Solarization & FYM Basal Application', 'offset': 0, 'cat': 'fertilizer', 'prio': 'medium'},
            {'title': 'Seed Dibbling on Ridges with Pre-emergence Herbicide', 'offset': 7, 'cat': 'seed', 'prio': 'high'},
            {'title': 'Gap Filling & Thinning to Single Healthy Plant', 'offset': 20, 'cat': 'general', 'prio': 'medium'},
            {'title': 'Square Formation: 1st Nitrogen Split & Sucking Pest Scout', 'offset': 45, 'cat': 'fertilizer', 'prio': 'high'},
            {'title': 'Flowering & Boll Setting: Foliar Spray of 2% DAP + Boron', 'offset': 75, 'cat': 'spray', 'prio': 'high'},
            {'title': 'Peak Boll Maturation: Regulated Drip Irrigation', 'offset': 110, 'cat': 'irrigation', 'prio': 'medium'},
            {'title': 'First Clean Cotton Boll Picking in Morning Sunshine', 'offset': 140, 'cat': 'harvest', 'prio': 'high'},
            {'title': 'Second Cotton Boll Picking', 'offset': 165, 'cat': 'harvest', 'prio': 'medium'},
        ]
    }

    selected_schedule = schedules.get(crop, schedules['rice'])
    created_tasks = []

    for item in selected_schedule:
        task_due = p_date + timedelta(days=item['offset'])
        task = FarmingTask(
            user_id=user_id,
            farm_id=farm_id,
            crop=crop.capitalize(),
            title=item['title'],
            description=f"Generated calendar task for {crop.capitalize()} at Day +{item['offset']} from planting date {planting_date_str}.",
            task_category=item['cat'],
            priority=item['prio'],
            due_date=task_due,
            status='pending'
        )
        db.session.add(task)
        created_tasks.append(task)

    db.session.commit()
    return jsonify({
        'message': f"Created {len(created_tasks)} automated farming tasks for {crop.capitalize()}",
        'tasks': [t.to_dict() for t in created_tasks]
    }), 201
