// Homework Grading Module
const Homework = {
  selectedTopic: null,
  audioFile: null,
  audioUrl: null,
  isPlaying: false,

  elements: {
    topicSelect: null,
    fileUploadArea: null,
    homeworkAudio: null,
    fileName: null,
    submitBtn: null,
    gradingResult: null,
    overallScore: null,
    feedbackContent: null,
    refContent: null,
    resetBtn: null,
    playBtn: null
  },

  init() {
    this.cacheElements();
    this.bindEvents();
    this.loadPart2Topics();
  },

  cacheElements() {
    this.elements.topicSelect = document.getElementById('homework-topic');
    this.elements.fileUploadArea = document.getElementById('file-upload-area');
    this.elements.homeworkAudio = document.getElementById('homework-audio');
    this.elements.fileName = document.getElementById('file-name');
    this.elements.submitBtn = document.getElementById('submit-homework');
    this.elements.gradingResult = document.getElementById('grading-result');
    this.elements.overallScore = document.getElementById('overall-score');
    this.elements.feedbackContent = document.getElementById('feedback-content');
    this.elements.refContent = document.getElementById('ref-content');
    this.elements.resetBtn = document.getElementById('reset-homework');
  },

  bindEvents() {
    // Topic selection
    this.elements.topicSelect?.addEventListener('change', (e) => {
      this.selectedTopic = e.target.value;
      this.checkSubmitEnabled();
    });

    // File upload area click
    this.elements.fileUploadArea?.addEventListener('click', () => {
      this.elements.homeworkAudio?.click();
    });

    // File input change
    this.elements.homeworkAudio?.addEventListener('change', (e) => {
      this.handleFileSelect(e.target.files[0]);
    });

    // Drag and drop
    this.elements.fileUploadArea?.addEventListener('dragover', (e) => {
      e.preventDefault();
      this.elements.fileUploadArea.classList.add('dragover');
    });

    this.elements.fileUploadArea?.addEventListener('dragleave', () => {
      this.elements.fileUploadArea.classList.remove('dragover');
    });

    this.elements.fileUploadArea?.addEventListener('drop', (e) => {
      e.preventDefault();
      this.elements.fileUploadArea.classList.remove('dragover');
      const file = e.dataTransfer.files[0];
      if (file && file.type.startsWith('audio/')) {
        this.handleFileSelect(file);
      }
    });

    // Submit button
    this.elements.submitBtn?.addEventListener('click', () => {
      this.submitHomework();
    });

    // Reset button
    this.elements.resetBtn?.addEventListener('click', () => {
      this.reset();
    });

    // Language toggle for reference answer
    document.querySelectorAll('.ref-toggle .lang-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const lang = e.target.dataset.lang;
        document.querySelectorAll('.ref-toggle .lang-btn').forEach(b => {
          b.classList.toggle('active', b.dataset.lang === lang);
        });
        this.showReferenceAnswer(lang);
      });
    });
  },

  loadPart2Topics() {
    const topics = Topics.getByPart(2);
    if (!this.elements.topicSelect) return;

    this.elements.topicSelect.innerHTML = '<option value="">-- 请选择 Part 2 题目 --</option>';
    topics.forEach(topic => {
      const option = document.createElement('option');
      option.value = topic.id;
      option.textContent = `${topic.category}`;
      this.elements.topicSelect.appendChild(option);
    });
  },

  handleFileSelect(file) {
    if (!file) return;

    this.audioFile = file;

    // Show file name
    this.elements.fileName?.classList.remove('hidden');
    if (this.elements.fileName) {
      this.elements.fileName.textContent = `已选择: ${file.name}`;
    }

    // Create audio URL for playback
    this.audioUrl = URL.createObjectURL(file);

    // Update upload area style
    this.elements.fileUploadArea?.classList.add('has-file');

    this.checkSubmitEnabled();
  },

  checkSubmitEnabled() {
    const canSubmit = this.selectedTopic && this.audioFile;
    if (this.elements.submitBtn) {
      this.elements.submitBtn.disabled = !canSubmit;
    }
  },

  async submitHomework() {
    if (!this.selectedTopic || !this.audioFile) return;

    // Show loading state
    this.elements.submitBtn.innerHTML = `
      <svg class="spinner" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="10" stroke-dasharray="32" stroke-dashoffset="32"/>
      </svg>
      分析中...
    `;
    this.elements.submitBtn.disabled = true;

    // Simulate analysis delay
    await this.delay(2000);

    // Get topic data
    const topic = Topics.getById(this.selectedTopic);
    if (!topic) return;

    // Generate mock grading result
    const scores = this.generateMockScores();
    const feedback = this.generateFeedback(scores);

    // Display results
    this.displayResults(scores, feedback, topic);

    // Hide form, show results
    document.querySelector('.homework-form')?.classList.add('hidden');
    this.elements.gradingResult?.classList.remove('hidden');

    // Scroll to results
    this.elements.gradingResult?.scrollIntoView({ behavior: 'smooth' });
  },

  generateMockScores() {
    return {
      overall: 65 + Math.floor(Math.random() * 20),
      fluency: 60 + Math.floor(Math.random() * 25),
      pronunciation: 62 + Math.floor(Math.random() * 23),
      vocabulary: 65 + Math.floor(Math.random() * 22),
      grammar: 60 + Math.floor(Math.random() * 25),
      coherence: 63 + Math.floor(Math.random() * 22)
    };
  },

  generateFeedback(scores) {
    const feedbacks = [];

    if (scores.fluency < 70) {
      feedbacks.push({
        type: 'fluency',
        text: '语速有些不均匀，建议练习连读和失去爆破技巧。注意句子间的自然停顿。'
      });
    } else {
      feedbacks.push({
        type: 'fluency',
        text: '语速适中，表达流畅度良好。继续练习保持这种状态。'
      });
    }

    if (scores.pronunciation < 70) {
      feedbacks.push({
        type: 'pronunciation',
        text: '部分元音发音需要改进，如 /æ/、/e/、/ɑː/ 等。注意重音位置。'
      });
    } else {
      feedbacks.push({
        type: 'pronunciation',
        text: '发音清晰易懂，个别单词可以更加准确。'
      });
    }

    if (scores.vocabulary < 70) {
      feedbacks.push({
        type: 'vocabulary',
        text: '词汇量有待提高，建议多使用同义词替换和高级词汇。'
      });
    } else {
      feedbacks.push({
        type: 'vocabulary',
        text: '词汇运用得当，使用了一些高级词汇和短语表达。'
      });
    }

    if (scores.grammar < 70) {
      feedbacks.push({
        type: 'grammar',
        text: '注意时态一致性和主谓一致。尝试使用复合句和从句。'
      });
    } else {
      feedbacks.push({
        type: 'grammar',
        text: '语法结构正确，能灵活运用多种句式。'
      });
    }

    if (scores.coherence < 70) {
      feedbacks.push({
        type: 'coherence',
        text: '建议多使用连接词（如however, moreover, on the other hand）来增强逻辑性。'
      });
    } else {
      feedbacks.push({
        type: 'coherence',
        text: '表达逻辑清晰，段落组织有条理。'
      });
    }

    return feedbacks;
  },

  displayResults(scores, feedback, topic) {
    // Overall score
    if (this.elements.overallScore) {
      this.elements.overallScore.querySelector('.score-value').textContent = scores.overall;
      // Update circle color based on score
      const hue = scores.overall >= 80 ? '145' : scores.overall >= 65 ? '45' : '0';
      this.elements.overallScore.style.background = `linear-gradient(135deg, hsl(${hue}, 70%, 50%), hsl(${hue}, 70%, 40%))`;
    }

    // Score bars
    this.animateScoreBar('hw-fluency', 'hw-fluency-num', scores.fluency);
    this.animateScoreBar('hw-pronunciation', 'hw-pronunciation-num', scores.pronunciation);
    this.animateScoreBar('hw-vocabulary', 'hw-vocabulary-num', scores.vocabulary);
    this.animateScoreBar('hw-grammar', 'hw-grammar-num', scores.grammar);
    this.animateScoreBar('hw-coherence', 'hw-coherence-num', scores.coherence);

    // Feedback
    if (this.elements.feedbackContent) {
      this.elements.feedbackContent.innerHTML = '<ul>' +
        feedback.map(f => `<li>${f.text}</li>`).join('') +
        '</ul>';
    }

    // Reference answer (default to English)
    this.showReferenceAnswer('en');

    // Store topic for reference answer language switch
    this.currentTopic = topic;
  },

  animateScoreBar(barId, numId, score) {
    const bar = document.getElementById(barId);
    const num = document.getElementById(numId);
    if (bar) bar.style.width = `${score}%`;
    if (num) num.textContent = score;
  },

  showReferenceAnswer(lang) {
    if (!this.currentTopic) return;

    const answer = lang === 'cn' ? this.currentTopic.answer_cn : this.currentTopic.answer_en;
    if (this.elements.refContent) {
      this.elements.refContent.textContent = answer;
    }
  },

  reset() {
    this.selectedTopic = null;
    this.audioFile = null;
    this.audioUrl = null;

    // Reset form
    if (this.elements.topicSelect) this.elements.topicSelect.value = '';
    if (this.elements.fileName) {
      this.elements.fileName.classList.add('hidden');
      this.elements.fileName.textContent = '';
    }
    if (this.elements.homeworkAudio) this.elements.homeworkAudio.value = '';
    this.elements.fileUploadArea?.classList.remove('has-file');

    // Reset submit button
    if (this.elements.submitBtn) {
      this.elements.submitBtn.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="22" y1="2" x2="11" y2="13"/>
          <polygon points="22 2 15 22 11 13 2 9 22 2"/>
        </svg>
        提交批改
      `;
      this.elements.submitBtn.disabled = true;
    }

    // Show form, hide results
    document.querySelector('.homework-form')?.classList.remove('hidden');
    if (this.elements.gradingResult) this.elements.gradingResult.classList.add('hidden');
  },

  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
};

// Export
window.Homework = Homework;
