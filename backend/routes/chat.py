from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity, verify_jwt_in_request
from models import db
from models.models import ChatHistory
from services.chatbot_service import chatbot_service

chat_bp = Blueprint('chat', __name__, url_prefix='/api/chat')

@chat_bp.route('', methods=['POST'])
def query_assistant():
    data = request.get_json() or {}
    question = data.get('question', '').strip()
    language = data.get('language', 'en').strip().lower()

    if not question:
        return jsonify({'error': 'Please provide a question or farming issue'}), 400

    response = chatbot_service.query(question=question, language=language)

    # Save to ChatHistory if user is logged in
    try:
        verify_jwt_in_request(optional=True)
        user_identity = get_jwt_identity()
        if user_identity:
            user_id = int(user_identity)
            chat_record = ChatHistory(
                user_id=user_id,
                question=question,
                answer=response['answer'],
                language=language
            )
            db.session.add(chat_record)
            db.session.commit()
    except Exception as e:
        print(f"Chat DB save note: {e}")

    return jsonify({
        'status': 'success',
        'reply': response['answer'],
        'engine': response['engine'],
        'is_ai_connected': response['is_ai_connected'],
        'language': response['language']
    }), 200

@chat_bp.route('/history', methods=['GET'])
@jwt_required()
def get_chat_history():
    user_id = int(get_jwt_identity())
    history = ChatHistory.query.filter_by(user_id=user_id).order_by(ChatHistory.created_at.asc()).all()
    return jsonify({
        'history': [h.to_dict() for h in history]
    }), 200

@chat_bp.route('/history', methods=['DELETE'])
@jwt_required()
def clear_chat_history():
    user_id = int(get_jwt_identity())
    ChatHistory.query.filter_by(user_id=user_id).delete()
    db.session.commit()
    return jsonify({'message': 'Conversation history cleared successfully'}), 200
