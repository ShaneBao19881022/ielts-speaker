// Topics Module
const Topics = {
  data: null,
  currentFilter: 'all',
  currentLang: 'en',

  async load() {
    try {
      const response = await fetch('/data/topics.json');
      this.data = await response.json();
      return this.data;
    } catch (error) {
      console.error('Failed to load topics:', error);
      return null;
    }
  },

  getAll() {
    return this.data?.topics || [];
  },

  getByPart(part) {
    return this.getAll().filter(t => t.part === part);
  },

  getFiltered(part) {
    if (part === 'all') return this.getAll();
    return this.getByPart(parseInt(part));
  },

  getById(id) {
    return this.getAll().find(t => t.id === id);
  },

  getStats() {
    const topics = this.getAll();
    return {
      total: topics.length,
      part1: topics.filter(t => t.part === 1).length,
      part2: topics.filter(t => t.part === 2).length,
      part3: topics.filter(t => t.part === 3).length
    };
  },

  getAnswer(topic, lang = 'en') {
    if (!topic) return '';
    return lang === 'cn' ? topic.answer_cn : topic.answer_en;
  },

  formatQuestions(questions) {
    if (!questions || !Array.isArray(questions)) return '';
    return questions.map((q, i) => `
      <li>
        <span class="question-number">${i + 1}</span>
        <span>${q}</span>
      </li>
    `).join('');
  },

  renderTopicsList(topics, container) {
    if (!topics || topics.length === 0) {
      container.innerHTML = '<p class="no-topics">暂无题目</p>';
      return;
    }

    container.innerHTML = topics.map(topic => `
      <div class="topic-card" data-id="${topic.id}">
        <div class="topic-card-header">
          <span class="topic-badge ${topic.part === 2 ? 'part2' : ''}">Part ${topic.part}</span>
          <span class="topic-title">${topic.category}</span>
        </div>
        ${topic.part === 2 && topic.cue_card ?
          `<p class="topic-preview">${topic.cue_card.split('\n')[0]}</p>` :
          `<p class="topic-preview">${topic.questions?.slice(0, 2).join(' / ') || ''}</p>`
        }
      </div>
    `).join('');
  }
};

// Export for use in app.js
window.Topics = Topics;
