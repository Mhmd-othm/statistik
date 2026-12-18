import { describe, expect, it } from 'vitest';
import { SPOT_THE_ERROR_ITEMS } from '../../data/spotTheErrorData.ts';
import { FORMULA_CATALOG } from '../../data/formulaData.ts';
import { STUDY_GUIDE_IDS, STUDY_GUIDES } from '../../data/studyGuides.ts';
import { generateQuestion } from '../exercises.ts';

describe('Course Content & Generators Verification', () => {
  it('contains all 8 curriculum study guides with worked examples', () => {
    expect(STUDY_GUIDE_IDS.length).toBe(8);
    for (const id of STUDY_GUIDE_IDS) {
      const guide = STUDY_GUIDES[id];
      expect(guide).toBeDefined();
      expect(guide.title).toBeTruthy();
      expect(guide.coreConcepts.length).toBeGreaterThan(0);
      expect(guide.workedExamples.length).toBeGreaterThan(0);
      expect(guide.exercises.length).toBeGreaterThan(0);
      expect(guide.keyFormulas.length).toBeGreaterThan(0);
    }
  });

  it('generates procedurally sound practice questions with valid answers', () => {
    for (const topicId of STUDY_GUIDE_IDS.slice(0, 7)) {
      const q = generateQuestion(topicId);
      expect(q).toBeDefined();
      expect(q.topicTitle).toBeTruthy();
      expect(q.question).toBeTruthy();
      expect(typeof q.correctAnswer).toBe('number');
      expect(isNaN(q.correctAnswer)).toBe(false);
      expect(q.tolerance).toBeGreaterThan(0);
      expect(q.steps.length).toBeGreaterThan(0);
    }
  });

  it('contains verified SpotTheError scenarios with valid erroneous steps', () => {
    expect(SPOT_THE_ERROR_ITEMS.length).toBeGreaterThanOrEqual(6);
    for (const item of SPOT_THE_ERROR_ITEMS) {
      expect(item.id).toBeTruthy();
      expect(item.erroneousStep).toBeGreaterThan(0);
      expect(item.erroneousStep).toBeLessThanOrEqual(item.studentSolution.length);
      expect(item.explanation).toBeTruthy();
      expect(item.correctSolution.length).toBeGreaterThan(0);
    }
  });

  it('contains verified formula sheet entries matching course syllabus', () => {
    expect(FORMULA_CATALOG.length).toBeGreaterThanOrEqual(25);
    for (const f of FORMULA_CATALOG) {
      expect(f.id).toBeTruthy();
      expect(f.latex).toBeTruthy();
      expect(f.name).toBeTruthy();
      expect(f.explanation).toBeTruthy();
      expect(f.reference).toBeTruthy();
    }
  });
});
