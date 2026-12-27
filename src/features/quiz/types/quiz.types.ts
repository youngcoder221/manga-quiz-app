export type QuestionCategory = "studio" | "year" | "character" | "cover";

export type QuizQuestion = {
  id: string;
  category: QuestionCategory;
  prompt: string;
  imageUrl?: string;
  options: string[];
  correctAnswer: string;
  animeTitle: string;
};