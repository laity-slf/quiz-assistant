// popup.js - 设置界面逻辑

const DEFAULT_CONFIG = {
  apiUrl: 'https://api.minimax.chat/v1/text/chatcompletion_pro',
  apiKey: '',
  toUsers: 'laity'
};

document.addEventListener('DOMContentLoaded', () => {
  // 加载已有配置
  chrome.storage.sync.get(DEFAULT_CONFIG, items => {
    document.getElementById('apiKey').value = items.apiKey || '';
    document.getElementById('apiUrl').value = items.apiUrl || DEFAULT_CONFIG.apiUrl;
    document.getElementById('toUsers').value = items.toUsers || 'laity';
  });

  // 保存配置
  document.getElementById('save').addEventListener('click', () => {
    const apiKey = document.getElementById('apiKey').value.trim();
    const apiUrl = document.getElementById('apiUrl').value.trim() || DEFAULT_CONFIG.apiUrl;
    const toUsers = document.getElementById('toUsers').value.trim() || 'laity';

    chrome.storage.sync.set({ apiKey, apiUrl, toUsers }, () => {
      const status = document.getElementById('status');
      status.textContent = '配置已保存';
      status.className = 'status success';
      status.style.display = 'block';

      setTimeout(() => {
        status.style.display = 'none';
      }, 2000);
    });
  });
});