// Popup script
document.addEventListener('DOMContentLoaded', () => {
  chrome.storage.local.get(['ratings'], (result) => {
    const ratings = result.ratings || {};
    const list = document.getElementById('ratings-list');
    for (const [dish, rating] of Object.entries(ratings)) {
      const li = document.createElement('li');
      li.textContent = `${dish}: ${rating}`;
      list.appendChild(li);
    }
  });
});