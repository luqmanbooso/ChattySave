// popup.js - Script for the extension popup

document.addEventListener('DOMContentLoaded', () => {
  const chatList = document.getElementById('chatList');

  function loadChats() {
    chrome.storage.local.get(['savedChats'], (result) => {
      let savedChats = result.savedChats || [];
      
      // Migration: convert old string format to object format
      if (savedChats.length > 0 && typeof savedChats[0] === 'string') {
        savedChats = savedChats.map(url => {
          const id = url.split('/').pop();
          return { url: url, pinned: false, name: `Chat: ${id}` };
        });
        chrome.storage.local.set({ savedChats: savedChats });
      }
      // Migration: add name if missing
      if (savedChats.length > 0 && !savedChats[0].hasOwnProperty('name')) {
        savedChats = savedChats.map(chat => {
          if (!chat.name) {
            const id = chat.url.split('/').pop();
            chat.name = `Chat: ${id}`;
          }
          return chat;
        });
        chrome.storage.local.set({ savedChats: savedChats });
      }

      chatList.innerHTML = ''; // Clear the list

      if (savedChats.length === 0) {
        const li = document.createElement('li');
        li.className = 'no-chats';
        li.textContent = 'No chats saved yet.';
        chatList.appendChild(li);
        return;
      }

      // Sort: pinned first
      savedChats.sort((a, b) => b.pinned - a.pinned);

      savedChats.forEach((chat, index) => {
        const li = document.createElement('li');

        const a = document.createElement('a');
        a.className = 'chat-link';
        if (chat.pinned) a.classList.add('pinned');
        a.href = chat.url;
        a.target = '_blank';
        a.textContent = chat.pinned ? `📌 ${chat.name}` : chat.name;
        li.appendChild(a);

        const pinBtn = document.createElement('button');
        pinBtn.className = chat.pinned ? 'unpin' : 'pin';
        pinBtn.textContent = chat.pinned ? 'Unpin' : 'Pin';
        pinBtn.onclick = () => togglePin(chat.url);
        li.appendChild(pinBtn);

        const renameBtn = document.createElement('button');
        renameBtn.className = 'rename';
        renameBtn.textContent = 'Rename';
        renameBtn.onclick = () => renameChat(chat.url);
        li.appendChild(renameBtn);

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete';
        deleteBtn.textContent = 'Delete';
        deleteBtn.onclick = () => deleteChat(chat.url);
        li.appendChild(deleteBtn);

        chatList.appendChild(li);
      });
    });
  }

  function togglePin(url) {
    chrome.storage.local.get(['savedChats'], (result) => {
      let savedChats = result.savedChats || [];
      const chat = savedChats.find(c => c.url === url);
      if (chat) {
        const pinnedCount = savedChats.filter(c => c.pinned).length;
        if (!chat.pinned && pinnedCount >= 3) {
          alert('You can only pin up to 3 chats.');
          return;
        }
        chat.pinned = !chat.pinned;
        chrome.storage.local.set({ savedChats: savedChats }, loadChats);
      }
    });
  }

  function renameChat(url) {
    chrome.storage.local.get(['savedChats'], (result) => {
      let savedChats = result.savedChats || [];
      const chat = savedChats.find(c => c.url === url);
      if (chat) {
        const currentName = chat.name;
        const newName = prompt('Enter new name for this chat:', currentName);
        if (newName && newName.trim() !== '' && newName !== currentName) {
          chat.name = newName.trim();
          chrome.storage.local.set({ savedChats: savedChats }, loadChats);
        }
      }
    });
  }

  function deleteChat(url) {
    chrome.storage.local.get(['savedChats'], (result) => {
      let savedChats = result.savedChats || [];
      const index = savedChats.findIndex(c => c.url === url);
      if (index !== -1) {
        savedChats.splice(index, 1);
        chrome.storage.local.set({ savedChats: savedChats }, loadChats);
      }
    });
  }

  loadChats();
});