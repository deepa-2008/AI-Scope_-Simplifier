from flask import Flask, jsonify, request
from flask_cors import CORS
from analyzer import analyze_message

app = Flask(__name__)
CORS(app)


@app.route('/api/health')
def health():
    return jsonify({"status": "ok"})


@app.route('/api/analyze', methods=['POST'])
def analyze():
    data = request.get_json(silent=True) or {}
    title = (data.get('project_title') or '').strip()
    message = (data.get('client_message') or '').strip()

    if not message:
        return jsonify({"error": "Client message cannot be empty."}), 400
    if len(message) < 10:
        return jsonify({"error": "Client message is too short to analyse."}), 400

    result = analyze_message(message)
    result['project_title'] = title or 'Untitled Project'
    result['client_message'] = message
    return jsonify(result)


@app.route('/api/questions', methods=['POST'])
def questions():
    data = request.get_json(silent=True) or {}
    message = (data.get('client_message') or '').strip()
    if not message:
        return jsonify({"error": "Client message cannot be empty."}), 400
    return jsonify({"questions": analyze_message(message)['questions']})


if __name__ == '__main__':
    app.run(port=5000, debug=True)