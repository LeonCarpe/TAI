const fs = require('fs');
const path = require('path');

const repoPath = '/tmp/EstudiaTAI-app/app/src/main/assets';
const blocks = ['block1', 'block2', 'block3', 'block4'];

let existingQuestions = [];
try {
  existingQuestions = JSON.parse(fs.readFileSync('src/data/questions.json', 'utf8'));
} catch (e) {
  console.log("Error reading questions.json", e);
}

const blocksMap = {
  'block1': 'Bloque I',
  'block2': 'Bloque II',
  'block3': 'Bloque III',
  'block4': 'Bloque IV'
};

let importedCount = 0;

blocks.forEach((blockDir, blockIdx) => {
  const bPath = path.join(repoPath, blockDir);
  if (!fs.existsSync(bPath)) return;
  
  const files = fs.readdirSync(bPath).filter(f => f.endsWith('.json'));
  files.forEach(file => {
    const topicNum = file.match(/topic(\d+)/)[1];
    const data = JSON.parse(fs.readFileSync(path.join(bPath, file), 'utf8'));
    
    data.questions.forEach(q => {
      const formattedQ = {
        id: `estudiatai_b${blockIdx+1}_t${topicNum}_q${q.questionId}`,
        topicId: `b${blockIdx+1}_t${topicNum}`,
        block: blocksMap[blockDir],
        question: q.question,
        options: q.options.map((opt, i) => `${String.fromCharCode(97+i)}) ${opt}`),
        correctAnswer: q.correctAnswer,
        explanation: q.explanation || "Pregunta extraída de base oficial.",
        source: "Examen TAI Oficial / EstudiaTAI"
      };
      existingQuestions.push(formattedQ);
      importedCount++;
    });
  });
});

fs.writeFileSync('src/data/questions.json', JSON.stringify(existingQuestions, null, 2));
console.log(`Imported ${importedCount} questions successfully!`);
