// background.js - AI调用 + 微信推送

// 默认配置
const DEFAULT_CONFIG = {
  apiUrl: 'https://api.minimax.chat/v1/text/chatcompletion_pro',
  apiKey: '',  // 通过 chrome.storage 配置
  toUsers: 'laity',
  wxPusherUrl: 'http://localhost:9001/push'
};

// 从存储加载配置
async function loadConfig() {
  return new Promise(resolve => {
    chrome.storage.sync.get(DEFAULT_CONFIG, items => {
      resolve(items);
    });
  });
}

// 调用AI获取答案
async function getAnswerFromAI(question, config) {
  if (!config.apiKey) {
    throw new Error('请先配置 API Key');
  }

  const response = await fetch(config.apiUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${config.apiKey}`
    },
    body: JSON.stringify({
      model: 'MiniMax-Text-2.7',
      messages: [
        {
          role: 'user',
          content: `请回答以下选择题/填空题，只给出最终答案，不需要解释过程。\n\n${question}`
        }
      ]
    })
  });

  if (!response.ok) {
    throw new Error(`AI API 请求失败: ${response.status}`);
  }

  const data = await response.json();
  // 提取AI回复的答案
  const answer = data.choices?.[0]?.message?.content || '';
  return answer.trim();
}

// 推送答案到微信
async function pushToWeChat(answer, config) {
  const response = await fetch(config.wxPusherUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      content: answer,
      to_users: config.toUsers
    })
  });

  if (!response.ok) {
    throw new Error(`微信推送失败: ${response.status}`);
  }

  return await response.json();
}

// 处理快捷键命令
chrome.commands.onCommand.addListener(async (command) => {
  if (command !== 'get-answer') return;

  console.log('[Quiz Assistant] 快捷键触发');

  try {
    // 获取当前tab
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    // 执行content script提取题目
    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => window.getQuizQuestion?.() || ''
    });

    const question = results[0]?.result;
    if (!question || question.length < 10) {
      console.log('[Quiz Assistant] 未识别到有效题目');
      return;
    }

    // 加载配置
    const config = await loadConfig();

    // 调用AI获取答案
    console.log('[Quiz Assistant] 调用AI...');
    const answer = await getAnswerFromAI(question, config);
    console.log('[Quiz Assistant] AI答案:', answer);

    // 推送微信
    console.log('[Quiz Assistant] 推送微信...');
    const result = await pushToWeChat(answer, config);
    console.log('[Quiz Assistant] 推送结果:', result);

  } catch (error) {
    console.error('[Quiz Assistant] 错误:', error);
  }
});

// 监听来自content的消息
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'pushAnswer') {
    loadConfig().then(config => {
      pushToWeChat(request.answer, config).then(sendResponse);
    });
    return true;
  }
});