import os
import json
import uuid

repo_path = '/tmp/EstudiaTAI-app/app/src/main/assets'
blocks = ['block1', 'block2', 'block3', 'block4']

try:
    with open('src/data/questions.json', 'r') as f:
        existing = json.load(f)
except Exception:
    existing = []

blocks_map = {
    'block1': 'Bloque I',
    'block2': 'Bloque II',
    'block3': 'Bloque III',
    'block4': 'Bloque IV'
}

imported_count = 0

def extract_questions(obj, b_id, t_id):
    global imported_count
    if isinstance(obj, dict):
        if 'question' in obj and 'options' in obj and 'correctAnswer' in obj:
            # Format the options
            opts = obj['options']
            formatted_opts = [f"{chr(97+i)}) {opt}" for i, opt in enumerate(opts)]
            
            existing.append({
                "id": f"estudiatai_{uuid.uuid4().hex[:8]}",
                "topicId": f"b{b_id}_t{t_id}",
                "block": blocks_map[f'block{b_id}'],
                "question": obj['question'],
                "options": formatted_opts,
                "correctAnswer": obj['correctAnswer'],
                "explanation": obj.get('explanation', "Pregunta extraída de base oficial."),
                "source": "Examen TAI Oficial / EstudiaTAI"
            })
            imported_count += 1
        else:
            for k, v in obj.items():
                extract_questions(v, b_id, t_id)
    elif isinstance(obj, list):
        for item in obj:
            extract_questions(item, b_id, t_id)

for b_idx, block_dir in enumerate(blocks, 1):
    b_path = os.path.join(repo_path, block_dir)
    if not os.path.exists(b_path):
        continue
    for file in os.listdir(b_path):
        if not file.endswith('.json'):
            continue
        # Extract topic number from filename e.g., topic1.json
        import re
        m = re.search(r'topic(\d+)', file)
        t_id = m.group(1) if m else '1'
        
        with open(os.path.join(b_path, file), 'r') as f:
            data = json.load(f)
            extract_questions(data, b_idx, t_id)

with open('src/data/questions.json', 'w') as f:
    json.dump(existing, f, indent=2, ensure_ascii=False)

print(f"Imported {imported_count} questions successfully!")
