// content.js - 识别页面题目结构

// 常见选择题选项模式
const OPTION_PATTERNS = [
  /^[A-G]\s*[\.、)、]/,           // A. A、 A)
  /^[a-g]\s*[\.、)、]/,           // a. a、 a)
  /^Option\s*[A-G]/i,            // Option A
  /^\d+[\.、)、]/,               // 1. 1、 1)
];

// 常见题目容器选择器
const QUESTION_SELECTORS = [
  '.question',
  '.quiz-question',
  '.exam-question',
  '[class*="question"]',
  'article',
  'section',
  '.item',
  '.problem'
];

function isOptionElement(el) {
  const text = el.textContent.trim();
  return OPTION_PATTERNS.some(p => p.test(text));
}

function extractQuestionAndOptions() {
  // 尝试查找题目容器
  let questionContainers = [];

  for (const selector of QUESTION_SELECTORS) {
    questionContainers = document.querySelectorAll(selector);
    if (questionContainers.length > 0) break;
  }

  // 如果没找到容器，尝试从列表项中提取
  if (questionContainers.length === 0) {
    const lists = document.querySelectorAll('li, div');
    const optionItems = [];

    lists.forEach(item => {
      if (isOptionElement(item)) {
        optionItems.push(item);
      }
    });

    if (optionItems.length > 0) {
      // 找到选项，尝试提取题目
      return extractFromOptions(optionItems);
    }
  }

  // 分析找到的容器
  let result = '';
  questionContainers.forEach(container => {
    result += extractFromContainer(container);
  });

  return result || extractAllText();
}

function extractFromOptions(optionItems) {
  // 选项前的文本通常是题目
  let questionText = '';
  const processedIndices = new Set();

  optionItems.forEach((item, index) => {
    // 检查前面是否有非选项元素
    const prevSiblings = getPreviousSiblings(item);
    for (const sibling of prevSiblings) {
      if (!isOptionElement(sibling) && sibling.textContent.trim()) {
        questionText += sibling.textContent.trim() + '\n';
        processedIndices.add(index);
        break;
      }
    }

    // 添加选项本身
    questionText += item.textContent.trim() + '\n';
  });

  return questionText.trim();
}

function getPreviousSiblings(el) {
  const siblings = [];
  let prev = el.previousElementSibling;
  while (prev) {
    siblings.push(prev);
    prev = prev.previousElementSibling;
  }
  return siblings;
}

function extractFromContainer(container) {
  // 查找所有段落和列表项
  const paras = container.querySelectorAll('p, li, div');
  let result = '';

  paras.forEach(p => {
    const text = p.textContent.trim();
    if (text && text.length > 5) {
      result += text + '\n';
    }
  });

  return result;
}

function extractAllText() {
  // 降级方案：获取可见文本
  const body = document.body.cloneNode(false);
  document.body.querySelectorAll('script, style, noscript').forEach(el => el.remove());

  const text = document.body.innerText;
  // 清理过多空白
  return text.replace(/\s+/g, ' ').trim().substring(0, 5000);
}

function extract() {
  const text = extractQuestionAndOptions();
  console.log('[Quiz Assistant] 识别到题目:', text.substring(0, 200));
  return text;
}

// 监听来自 background 的消息
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getQuestion') {
    const question = extract();
    sendResponse({ question: question });
  }
  return true;
});

// 导出给 background 调用
window.getQuizQuestion = extract;