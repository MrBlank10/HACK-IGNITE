import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_QUESTION_BANK_PATH = path.resolve(__dirname, '../../../assets/question-bank/questions.json');

export function loadAndValidateQuestionBank(filePath = DEFAULT_QUESTION_BANK_PATH) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Question bank file not found at: ${filePath}`);
  }

  const raw = fs.readFileSync(filePath, 'utf8');
  const questions = JSON.parse(raw);

  if (!Array.isArray(questions) || questions.length !== 50) {
    throw new Error(`Expected exactly 50 questions, found ${Array.isArray(questions) ? questions.length : 0}`);
  }

  const seenIds = new Set();
  const themeCounts = { KOLLYWOOD: 0, CRICKET: 0 };
  const categoryCounts = {
    QUICK_FIRE: 0,
    GUESS_OUTPUT: 0,
    DEBUG: 0,
    LOGIC: 0,
    FINAL_BOSS: 0
  };

  for (const q of questions) {
    if (!q.id || typeof q.id !== 'string') {
      throw new Error('Question is missing a valid string id');
    }
    if (seenIds.has(q.id)) {
      throw new Error(`Duplicate question ID detected: ${q.id}`);
    }
    seenIds.add(q.id);

    if (!['KOLLYWOOD', 'CRICKET'].includes(q.theme)) {
      throw new Error(`Invalid theme '${q.theme}' on question ${q.id}`);
    }
    themeCounts[q.theme] += 1;

    if (!Object.prototype.hasOwnProperty.call(categoryCounts, q.category)) {
      throw new Error(`Invalid category '${q.category}' on question ${q.id}`);
    }
    categoryCounts[q.category] += 1;

    if (!q.title || !q.question || !q.explanation) {
      throw new Error(`Question ${q.id} is missing title, question text, or explanation`);
    }

    if (!Array.isArray(q.options) || q.options.length !== 4) {
      throw new Error(`Question ${q.id} must have exactly 4 options`);
    }

    const optionIds = new Set(q.options.map((o) => o.id));
    for (const key of ['A', 'B', 'C', 'D']) {
      if (!optionIds.has(key)) {
        throw new Error(`Question ${q.id} is missing option ${key}`);
      }
    }

    if (!['A', 'B', 'C', 'D'].includes(q.correctOption)) {
      throw new Error(`Question ${q.id} has invalid correctOption: ${q.correctOption}`);
    }

    const normalizedTexts = new Set();
    for (const opt of q.options) {
      const norm = String(opt.text || '').trim().toLowerCase();
      if (!norm) {
        throw new Error(`Question ${q.id} has an empty option ${opt.id}`);
      }
      if (normalizedTexts.has(norm)) {
        throw new Error(`Question ${q.id} has duplicate option text: "${opt.text}"`);
      }
      normalizedTexts.add(norm);
    }
  }

  if (themeCounts.KOLLYWOOD !== 25 || themeCounts.CRICKET !== 25) {
    throw new Error(
      `Expected 25 KOLLYWOOD and 25 CRICKET questions, got ${themeCounts.KOLLYWOOD} KOLLYWOOD and ${themeCounts.CRICKET} CRICKET`
    );
  }

  if (
    categoryCounts.QUICK_FIRE < 4 ||
    categoryCounts.GUESS_OUTPUT < 4 ||
    categoryCounts.DEBUG < 3 ||
    categoryCounts.LOGIC < 3 ||
    categoryCounts.FINAL_BOSS < 1
  ) {
    throw new Error(`Insufficient category counts: ${JSON.stringify(categoryCounts)}`);
  }

  return {
    questions,
    stats: {
      total: questions.length,
      themes: themeCounts,
      categories: categoryCounts
    }
  };
}

export function seedQuestionsIntoDb(db, questions) {
  const upsert = db.prepare(`
    INSERT INTO questions (
      id, theme, category, title, question_text, code_snippet,
      option_a, option_b, option_c, option_d, correct_option, explanation, is_active
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    ON CONFLICT(id) DO UPDATE SET
      theme = excluded.theme,
      category = excluded.category,
      title = excluded.title,
      question_text = excluded.question_text,
      code_snippet = excluded.code_snippet,
      option_a = excluded.option_a,
      option_b = excluded.option_b,
      option_c = excluded.option_c,
      option_d = excluded.option_d,
      correct_option = excluded.correct_option,
      explanation = excluded.explanation,
      is_active = 1
  `);

  const runSeed = db.transaction((items) => {
    for (const q of items) {
      const optMap = Object.fromEntries(q.options.map((o) => [o.id, o.text]));
      upsert.run(
        q.id,
        q.theme,
        q.category,
        q.title,
        q.question,
        q.code || null,
        optMap.A,
        optMap.B,
        optMap.C,
        optMap.D,
        q.correctOption,
        q.explanation
      );
    }
  });

  runSeed(questions);
  return questions.length;
}
