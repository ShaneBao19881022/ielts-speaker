// Main Application
const App = {
  currentView: 'topics',
  currentTopic: null,
  currentLang: 'en',

  elements: {},

  async init() {
    this.cacheElements();
    this.bindEvents();
    await this.loadData();
    this.initModules();
  },

  cacheElements() {
    this.elements = {
      // Views
      topicsView: document.getElementById('topics-view'),
      practiceView: document.getElementById('practice-view'),
      recordView: document.getElementById('record-view'),

      // Navigation
      tabBtns: document.querySelectorAll('.tab-btn'),
      filterBtns: document.querySelectorAll('.filter-btn'),

      // Homework
      homeworkView: document.getElementById('homework-view'),

      // Topics
      topicsList: document.getElementById('topics-list'),
      totalTopics: document.getElementById('total-topics'),
      part1Count: document.getElementById('part1-count'),
      part2Count: document.getElementById('part2-count'),

      // Practice
      backBtn: document.getElementById('back-btn'),
      practicePart: document.getElementById('practice-part'),
      practiceTitle: document.getElementById('practice-title'),
      questionsCard: document.getElementById('questions-card'),
      cueCard: document.getElementById('cue-card'),
      cueCardContent: document.getElementById('cue-card-content'),
      answerText: document.getElementById('answer-text'),
      langBtns: document.querySelectorAll('.lang-btn'),
      copyBtn: document.getElementById('copy-answer'),
      part3Questions: document.getElementById('part3-questions'),
      part3List: document.getElementById('part3-list')
    };
  },

  bindEvents() {
    // Tab navigation
    this.elements.tabBtns?.forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.tab;
        this.switchTab(tab);
      });
    });

    // Part filter
    this.elements.filterBtns?.forEach(btn => {
      btn.addEventListener('click', () => {
        const part = btn.dataset.part;
        this.filterTopics(part);
      });
    });

    // Topic card clicks
    this.elements.topicsList?.addEventListener('click', (e) => {
      const card = e.target.closest('.topic-card');
      if (card) {
        const topicId = card.dataset.id;
        this.openPractice(topicId);
      }
    });

    // Back button
    this.elements.backBtn?.addEventListener('click', () => {
      this.showTopicsView();
    });

    // Language toggle
    this.elements.langBtns?.forEach(btn => {
      btn.addEventListener('click', () => {
        const lang = btn.dataset.lang;
        this.switchLanguage(lang);
      });
    });

    // Copy button
    this.elements.copyBtn?.addEventListener('click', () => {
      this.copyAnswer();
    });
  },

  async loadData() {
    const data = await Topics.load();
    if (data) {
      this.renderTopicsList();
      this.updateStats();
    }
  },

  initModules() {
    Timer.init();
    AudioRecorder.init();
    Homework.init();
  },

  switchTab(tab) {
    // Update tab buttons
    this.elements.tabBtns?.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === tab);
    });

    // Update views
    document.querySelectorAll('.view').forEach(view => {
      view.classList.remove('active');
    });

    if (tab === 'topics') {
      document.getElementById('topics-view')?.classList.add('active');
      this.currentView = tab;
    } else if (tab === 'record') {
      document.getElementById('record-view')?.classList.add('active');
      this.currentView = tab;
      AudioRecorder.reset();
    } else if (tab === 'homework') {
      document.getElementById('homework-view')?.classList.add('active');
      this.currentView = tab;
      Homework.reset();
    }
  },

  filterTopics(part) {
    // Update filter buttons
    this.elements.filterBtns?.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.part === part);
    });

    // Filter and render topics
    const filtered = Topics.getFiltered(part);
    Topics.renderTopicsList(filtered, this.elements.topicsList);
  },

  renderTopicsList() {
    const topics = Topics.getFiltered(this.elements.filterBtns?.querySelector('.active')?.dataset.part || 'all');
    Topics.renderTopicsList(topics, this.elements.topicsList);
  },

  updateStats() {
    const stats = Topics.getStats();
    if (this.elements.totalTopics) this.elements.totalTopics.textContent = stats.total;
    if (this.elements.part1Count) this.elements.part1Count.textContent = stats.part1;
    if (this.elements.part2Count) this.elements.part2Count.textContent = stats.part2;
  },

  openPractice(topicId) {
    const topic = Topics.getById(topicId);
    if (!topic) return;

    this.currentTopic = topic;
    this.currentLang = 'en';

    // Update practice view content
    this.elements.practicePart.textContent = `Part ${topic.part}`;
    this.elements.practiceTitle.textContent = topic.category;

    // Render questions
    if (topic.questions && topic.part === 1) {
      this.elements.questionsCard.innerHTML = `
        <h3>Questions</h3>
        <ul>${Topics.formatQuestions(topic.questions)}</ul>
      `;
      this.elements.questionsCard.classList.remove('hidden');
    } else {
      this.elements.questionsCard.classList.add('hidden');
    }

    // Show/hide cue card for Part 2
    if (topic.part === 2 && topic.cue_card) {
      this.elements.cueCard.classList.remove('hidden');
      this.elements.cueCardContent.textContent = topic.cue_card;
      Timer.show();
    } else {
      this.elements.cueCard.classList.add('hidden');
      Timer.hide();
    }

    // Show/hide Part 3 questions for Part 2
    if (topic.part === 2 && topic.questions_p3) {
      this.elements.part3Questions.classList.remove('hidden');
      this.elements.part3List.innerHTML = topic.questions_p3.map((q, i) => `<li>${q}</li>`).join('');
    } else {
      this.elements.part3Questions.classList.add('hidden');
    }

    // Update answer
    this.updateAnswer();

    // Reset language buttons
    this.elements.langBtns?.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.lang === 'en');
    });

    // Switch to practice view
    this.elements.topicsView?.classList.remove('active');
    this.elements.practiceView?.classList.add('active');

    // Scroll to top
    window.scrollTo(0, 0);
  },

  updateAnswer() {
    if (!this.currentTopic) return;

    const answer = Topics.getAnswer(this.currentTopic, this.currentLang);
    this.elements.answerText.textContent = answer;
  },

  switchLanguage(lang) {
    this.currentLang = lang;

    // Update language buttons
    this.elements.langBtns?.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.lang === lang);
    });

    // Update answer
    this.updateAnswer();
  },

  copyAnswer() {
    if (!this.currentTopic) return;

    const answer = Topics.getAnswer(this.currentTopic, this.currentLang);
    navigator.clipboard.writeText(answer).then(() => {
      // Show feedback
      const btn = this.elements.copyBtn;
      const originalText = btn.innerHTML;
      btn.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
        已复制
      `;
      btn.style.color = '#34C759';
      btn.style.borderColor = '#34C759';

      setTimeout(() => {
        btn.innerHTML = originalText;
        btn.style.color = '';
        btn.style.borderColor = '';
      }, 2000);
    });
  },

  showTopicsView() {
    Timer.reset();
    this.elements.practiceView?.classList.remove('active');
    this.elements.topicsView?.classList.add('active');
    this.currentTopic = null;
  }
};

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});

// Export for debugging
window.App = App;
