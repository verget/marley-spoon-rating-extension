// Popup script
document.addEventListener('DOMContentLoaded', () => {
  loadAndDisplayRatings();

  // Export button
  document.getElementById('exportBtn').addEventListener('click', () => {
    chrome.storage.local.get(['ratings'], (result) => {
      const ratings = result.ratings || {};
      const dataStr = JSON.stringify(ratings, null, 2);
      const blob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `marley-spoon-ratings-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
    });
  });

  // Import button
  document.getElementById('importBtn').addEventListener('click', () => {
    document.getElementById('fileInput').click();
  });

  // File input handler
  document.getElementById('fileInput').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const importedRatings = JSON.parse(event.target.result);

        // Merge with existing ratings (imported data takes precedence)
        chrome.storage.local.get(['ratings'], (result) => {
          const existingRatings = result.ratings || {};
          const mergedRatings = { ...existingRatings, ...importedRatings };

          chrome.storage.local.set({ ratings: mergedRatings }, () => {
            // Also sync to cloud
            chrome.storage.sync.set({ ratings: mergedRatings }, () => {
              if (chrome.runtime.lastError) {
                console.warn('Sync storage quota may be exceeded');
              }
            });
            loadAndDisplayRatings();
            alert(`Imported ${Object.keys(importedRatings).length} ratings`);
          });
        });
      } catch (err) {
        alert('Error importing file: ' + err.message);
      }
    };
    reader.readAsText(file);
  });
});

function loadAndDisplayRatings() {
  // Load from both sync and local, merge them
  chrome.storage.sync.get(['ratings'], (syncResult) => {
    chrome.storage.local.get(['ratings'], (localResult) => {
      const syncRatings = syncResult.ratings || {};
      const localRatings = localResult.ratings || {};
      const ratings = { ...syncRatings, ...localRatings };
      const list = document.getElementById('ratings-list');
      list.innerHTML = '';

      const entries = Object.entries(ratings).sort((a, b) => a[0].localeCompare(b[0]));

      for (const [dish, rating] of entries) {
        const li = document.createElement('li');

        const dishName = document.createElement('span');
        dishName.className = 'dish-name';
        dishName.textContent = `${dish}: ${'★'.repeat(rating)}${'☆'.repeat(5 - rating)}`;

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-btn';
        deleteBtn.textContent = '✕';
        deleteBtn.addEventListener('click', () => deleteRating(dish));

        li.appendChild(dishName);
        li.appendChild(deleteBtn);
        list.appendChild(li);
      }

      if (entries.length === 0) {
        const li = document.createElement('li');
        li.textContent = 'No ratings yet';
        li.style.textAlign = 'center';
        li.style.color = '#999';
        list.appendChild(li);
      }
    });
  });
}

function deleteRating(dishName) {
  if (!confirm(`Delete rating for "${dishName}"?`)) return;

  chrome.storage.local.get(['ratings'], (result) => {
    const ratings = result.ratings || {};
    delete ratings[dishName];

    chrome.storage.local.set({ ratings: ratings }, () => {
      // Also update sync storage
      chrome.storage.sync.set({ ratings: ratings }, () => {
        if (chrome.runtime.lastError) {
          console.warn('Sync storage error:', chrome.runtime.lastError);
        }
      });
      loadAndDisplayRatings();
    });
  });
}