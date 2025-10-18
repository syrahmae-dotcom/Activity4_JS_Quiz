// Improved JS with accessibility, keyboard navigation, bug fixes, and UX polish.

const quizData = [
  { question: "What does 'let' declare in JavaScript?", options: ["A constant value","A changeable variable","A function","An array"], correct: 1 },
  { question: "Which is the strict equality operator?", options: ["==","=","===","!="], correct: 2 },
  { question: "What is the purpose of a for loop?", options: ["To declare variables","To repeat code a set number of times","To handle events","To style elements"], correct: 1 },
  { question: "How do you select an element by ID in the DOM?", options: ["querySelector","getElementById","createElement","appendChild"], correct: 1 },
  { question: "Which keyword is used to declare a constant variable in JavaScript?", options: ["var", "const", "let", "static"], correct: 1 },
  { question: "What is the result of typeof null in JavaScript?", options: ["null", "object", "undefined", "number"], correct: 1}
];

let currentQuestion = 0;
let score = 0;
let totalQuestions = quizData.length;
let selectedAnswer = -1;
let timerInterval;
let timeLeft = 30;
let highScore = Number(localStorage.getItem('jsQuizHighScore') || 0);

// Utility: Update progress bar and progress attributes
function updateProgress(){
  const progress = ((currentQuestion + 1) / totalQuestions) * 100;
  const fill = document.getElementById('progress-fill');
  fill.style.width = progress + '%';
  document.getElementById('current-q').textContent = currentQuestion + 1;
  document.getElementById('total-q').textContent = totalQuestions;
  // update ARIA value
  const progressBar = document.getElementById('progress-bar');
  progressBar.setAttribute('aria-valuenow', Math.round(progress));
}

// Timer functions
function startTimer(){
  timeLeft = 30;
  const timerContainer = document.getElementById('timer-container');
  timerContainer.style.display = 'block';
  timerContainer.setAttribute('aria-hidden', 'false');
  document.getElementById('timer-text').textContent = timeLeft;
  document.getElementById('timer-fill').style.width = '100%';

  timerInterval = setInterval(() => {
    timeLeft--;
    document.getElementById('timer-text').textContent = timeLeft;
    document.getElementById('timer-fill').style.width = (timeLeft / 30 * 100) + '%';

    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      // Show correct answer briefly then auto-advance
      revealCorrectOnTimeout();
    }
  }, 1000);
}

function clearTimer(){
  if (timerInterval){
    clearInterval(timerInterval);
    timerInterval = null;
    const timerContainer = document.getElementById('timer-container');
    if (timerContainer) {
      timerContainer.style.display = 'none';
      timerContainer.setAttribute('aria-hidden', 'true');
    }
  }
}

function revealCorrectOnTimeout(){
  const options = document.querySelectorAll('.option');
  const correctIndex = quizData[currentQuestion].correct;
  options.forEach((opt, i) => {
    opt.disabled = true;
    opt.classList.remove('correct','incorrect');
    if (i === correctIndex) opt.classList.add('correct');
  });
  // show next button and mark selectedAnswer as -1 so score won't increment
  document.getElementById('next-btn').style.display = 'block';
  document.getElementById('next-btn').setAttribute('aria-hidden','false');
}

// Load and render a question
function loadQuestion(){
  try{
    const q = quizData[currentQuestion];
    if (!q) throw new Error('No question data');

    document.getElementById('question').textContent = q.question;
    const optionsDiv = document.getElementById('options');
    optionsDiv.innerHTML = '';

    q.options.forEach((option, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = option;
      btn.classList.add('option');
      btn.setAttribute('role','listitem');
      btn.setAttribute('aria-label', `Option ${index + 1}: ${option}`);
      btn.setAttribute('tabindex','0');
      btn.onclick = () => selectOption(index);
      // keyboard support: Enter or Space triggers selection
      btn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectOption(index); }
      });
      optionsDiv.appendChild(btn);
    });

    document.getElementById('next-btn').style.display = 'none';
    document.getElementById('next-btn').setAttribute('aria-hidden','true');

    updateProgress();
    // focus the first option for keyboard users
    window.requestAnimationFrame(()=>{
      const first = document.querySelector('.option');
      if (first) first.focus();
    });

    startTimer();
  }catch(error){
    console.error('Error loading question:', error);
    document.getElementById('question').innerHTML = '<p style="color: red;">Error loading question. Check console.</p>';
  }
}

function selectOption(index){
  if (selectedAnswer !== -1) return; // already chosen

  selectedAnswer = index;
  clearTimer();

  const options = document.querySelectorAll('.option');
  options.forEach((opt, i) => {
    opt.disabled = true;
    opt.classList.remove('correct','incorrect');
    if (i === quizData[currentQuestion].correct) opt.classList.add('correct');
    else if (i === index && index !== quizData[currentQuestion].correct) opt.classList.add('incorrect');
  });

  document.getElementById('next-btn').style.display = 'block';
  document.getElementById('next-btn').setAttribute('aria-hidden','false');
  // move focus to next button so keyboard users can continue easily
  document.getElementById('next-btn').focus();
}

function nextQuestion(){
  // Only award point if user explicitly selected the correct answer
  if (selectedAnswer === quizData[currentQuestion].correct) score++;

  currentQuestion++;
  selectedAnswer = -1;

  if (currentQuestion < totalQuestions){
    loadQuestion();
  }else{
    showScore();
  }
}

function showScore(){
  clearTimer();
  document.getElementById('question-container').style.display = 'none';
  document.getElementById('score-container').style.display = 'block';

  const percentage = Math.round((score / totalQuestions) * 100);
  document.getElementById('score-circle-text').textContent = score;
  document.getElementById('total-score').textContent = totalQuestions;

  let feedback = '';
  if (percentage >= 80) feedback = "Outstanding! You're a JavaScript wizard. 🌟";
  else if (percentage >= 60) feedback = "Well done! Keep practicing those concepts. 👍";
  else feedback = "Good start—dive back into the lecture notes for a refresh. 📚";
  document.getElementById('feedback').textContent = feedback;

  // high score logic
  if (score > highScore){
    highScore = score;
    localStorage.setItem('jsQuizHighScore', highScore);
    document.getElementById('high-score-val').textContent = highScore;
    document.getElementById('high-score').style.display = 'block';
  } else if (highScore > 0){
    document.getElementById('high-score-val').textContent = highScore;
    document.getElementById('high-score').style.display = 'block';
  }

  // focus restart for keyboard users
  document.getElementById('restart-btn').focus();
}

function restartQuiz(){
  currentQuestion = 0;
  score = 0;
  selectedAnswer = -1;
  document.getElementById('question-container').style.display = 'block';
  document.getElementById('score-container').style.display = 'none';
  document.getElementById('high-score').style.display = 'none';
  loadQuestion();
}

// attach restart button listener
document.addEventListener('DOMContentLoaded', () => {
  // show stored high score early (if any)
  if (highScore > 0){
    document.getElementById('high-score-val').textContent = highScore;
    document.getElementById('high-score').style.display = 'none'; // hidden until end, but value is ready
  }

  document.getElementById('restart-btn').addEventListener('click', restartQuiz);
  document.getElementById('next-btn').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); nextQuestion(); }
  });

  loadQuestion();
});