export type Question = {
  id: string;
  question: string;
  choices: string[];
  correctIndex: number;
  category: string;
};

export const questions: Question[] = [
  {
    id: 'q1',
    question: 'What does RAM stand for?',
    choices: ['Random Access Memory', 'Read And Modify', 'Rapid Array Module', 'Runtime Access Method'],
    correctIndex: 0,
    category: 'Tech',
  },
  {
    id: 'q2',
    question: 'What is the time complexity of binary search?',
    choices: ['O(n)', 'O(log n)', 'O(n²)', 'O(1)'],
    correctIndex: 1,
    category: 'Tech',
  },
  {
    id: 'q3',
    question: 'Which planet is closest to the Sun?',
    choices: ['Venus', 'Earth', 'Mercury', 'Mars'],
    correctIndex: 2,
    category: 'Science',
  },
  {
    id: 'q4',
    question: 'What does HTTP stand for?',
    choices: ['HyperText Transfer Protocol', 'High Tech Transfer Process', 'HyperText Transmission Path', 'Host Transfer Text Protocol'],
    correctIndex: 0,
    category: 'Tech',
  },
  {
    id: 'q5',
    question: 'Who invented the telephone?',
    choices: ['Thomas Edison', 'Nikola Tesla', 'Alexander Graham Bell', 'Albert Einstein'],
    correctIndex: 2,
    category: 'History',
  },
  {
    id: 'q6',
    question: 'What is the chemical symbol for gold?',
    choices: ['Go', 'Gd', 'Au', 'Ag'],
    correctIndex: 2,
    category: 'Science',
  },
  {
    id: 'q7',
    question: 'In React Native, which hook manages local state?',
    choices: ['useEffect', 'useContext', 'useReducer', 'useState'],
    correctIndex: 3,
    category: 'Tech',
  },
  {
    id: 'q8',
    question: 'What year did World War II end?',
    choices: ['1943', '1944', '1945', '1946'],
    correctIndex: 2,
    category: 'History',
  },
  {
    id: 'q9',
    question: 'What does CSS stand for?',
    choices: ['Cascading Style Sheets', 'Creative Style System', 'Computer Style Sheets', 'Coded Style Syntax'],
    correctIndex: 0,
    category: 'Tech',
  },
  {
    id: 'q10',
    question: 'How many bits are in a byte?',
    choices: ['4', '16', '32', '8'],
    correctIndex: 3,
    category: 'Tech',
  },
  {
    id: 'q11',
    question: 'What is the speed of light (approx)?',
    choices: ['300,000 km/s', '150,000 km/s', '1,000,000 km/s', '30,000 km/s'],
    correctIndex: 0,
    category: 'Science',
  },
  {
    id: 'q12',
    question: 'What language is used to style web pages?',
    choices: ['HTML', 'JavaScript', 'Python', 'CSS'],
    correctIndex: 3,
    category: 'Tech',
  },
  {
    id: 'q13',
    question: 'What is the powerhouse of the cell?',
    choices: ['Nucleus', 'Ribosome', 'Mitochondria', 'Golgi body'],
    correctIndex: 2,
    category: 'Science',
  },
  {
    id: 'q14',
    question: 'Which data structure uses LIFO order?',
    choices: ['Queue', 'Stack', 'Linked List', 'Tree'],
    correctIndex: 1,
    category: 'Tech',
  },
  {
    id: 'q15',
    question: 'What is 2 to the power of 10?',
    choices: ['512', '1024', '2048', '256'],
    correctIndex: 1,
    category: 'Math',
  },
];

export function getRandomQuestions(count: number = 5): Question[] {
  const shuffled = [...questions].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}
