// background.js - Service Worker for ChattySave Extension

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.url && changeInfo.url.startsWith('https://chatgpt.com/c/')) {
    saveChatUrl(changeInfo.url);
  }
});

function saveChatUrl(url) {
  chrome.storage.local.get(['savedChats'], (result) => {
    let savedChats = result.savedChats || [];
    // Check if URL is already saved
    const existing = savedChats.find(chat => chat.url === url);
    if (!existing) {
      const id = url.split('/').pop();
      savedChats.push({ url: url, pinned: false, name: `Chat: ${id}` });
      chrome.storage.local.set({ savedChats: savedChats }, () => {
        console.log('Chat URL saved:', url);
      });
    }
  });
}