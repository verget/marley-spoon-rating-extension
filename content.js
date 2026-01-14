// Content script for Marley Spoon Ratings Collector

// Inject CSS for stars
const style = document.createElement('style');
style.textContent = `
  .rating-stars {
    display: inline-block;
    font-size: 20px;
    cursor: pointer;
    margin-top: 0.5rem;
  }
  .rating-stars span {
    color: #ddd;
    transition: color 0.2s;
  }
  .rating-stars span.filled {
    color: #ffd700;
  }
  .rating-stars span:hover {
    color: #ffd700;
  }
  .rating-stars:has(span:nth-child(5):hover) span:nth-child(-n+5),
  .rating-stars:has(span:nth-child(4):hover) span:nth-child(-n+4),
  .rating-stars:has(span:nth-child(3):hover) span:nth-child(-n+3),
  .rating-stars:has(span:nth-child(2):hover) span:nth-child(-n+2),
  .rating-stars:has(span:nth-child(1):hover) span:nth-child(1) {
    color: #ffd700;
  }
`;
document.head.appendChild(style);

function renderRatings() {
  // Get ratings from both local and sync, merge them
  chrome.storage.sync.get(['ratings'], (syncResult) => {
    chrome.storage.local.get(['ratings'], (localResult) => {
      const syncRatings = syncResult.ratings || {};
      const localRatings = localResult.ratings || {};
      const ratings = { ...syncRatings, ...localRatings };
      const dishSelector = '.grid.grid-cols-1.gap-4.md\\:grid-cols-3 .rounded-container';
      let dishElements = document.querySelectorAll(dishSelector);

      // Fallback: try all .rounded-container with recipe titles
      if (dishElements.length === 0) {
        const allContainers = document.querySelectorAll('.rounded-container');
        dishElements = Array.from(allContainers).filter(c =>
          c.querySelector('.font-sans.text-sm.font-strong.leading-sm')
        );
      }

      // Filter to only recipe cards: must have an img with alt attribute (recipe image)
      // Exclude sidebar thumbnails (img with size-[74px] class)
      dishElements = Array.from(dishElements).filter(c => {
        const img = c.querySelector('img[alt]');
        if (!img || !img.alt || img.alt.length === 0) return false;
        // Exclude small thumbnail images from sidebar
        if (img.classList.contains('size-[74px]')) return false;
        return true;
      });

      function attachRatingToDish(dish) {
        try {
          if (dish.querySelector('.rating-stars')) return;

          // Try grid card selectors first
          let part1 = dish.querySelector('.font-sans.text-sm.font-strong.leading-sm')?.textContent?.trim() || '';
          let part2 = dish.querySelector('.font-sans.text-xs.leading-xs.mt-1')?.textContent?.trim() || '';
          let insertAfter = dish.querySelector('.font-sans.text-xs.leading-xs.mt-1');

          // If not found, try detail page selectors
          if (!part1 && !part2) {
            part1 = dish.querySelector('.font-serif.text-2xl.font-strong.leading-3xl')?.textContent?.trim() || '';
            part2 = dish.querySelector('.font-sans.text-base.leading-base.mt-1')?.textContent?.trim() || '';
            insertAfter = dish.querySelector('.font-sans.text-base.leading-base.mt-1');
          }

          const name = (part1 + ' ' + part2).trim();
          if (!name) return;

          const rating = ratings[name] || 0;
          const starsContainer = document.createElement('div');
          starsContainer.className = 'rating-stars';
          starsContainer.setAttribute('data-dish', name);

          for (let i = 1; i <= 5; i++) {
            const star = document.createElement('span');
            star.textContent = '★';
            if (i <= rating) {
              star.classList.add('filled');
            }
            star.addEventListener('click', (e) => {
              e.preventDefault();
              updateRating(name, i);
              // Update stars immediately
              const allStars = starsContainer.querySelectorAll('span');
              allStars.forEach((s, idx) => {
                if (idx < i) {
                  s.classList.add('filled');
                } else {
                  s.classList.remove('filled');
                }
              });
            });
            starsContainer.appendChild(star);
          }

          if (insertAfter) {
            insertAfter.parentNode.insertBefore(starsContainer, insertAfter.nextSibling);
          } else {
            dish.appendChild(starsContainer);
          }
        } catch (err) {
          console.error('[MS-Ratings] Error attaching stars:', err);
        }
      }

      dishElements.forEach((dish) => attachRatingToDish(dish));

      // Also check for detail page (different structure)
      // Must be inside .mb-8.bg-neutral-white container to avoid false positives
      const detailContainer = document.querySelector('.mb-8.bg-neutral-white');
      if (detailContainer) {
        const detailTitle = detailContainer.querySelector('.font-serif.text-2xl.font-strong.leading-3xl');
        if (detailTitle && !detailContainer.querySelector('.rating-stars')) {
          attachRatingToDish(detailContainer);
        }
      }
    });
  });
}

function updateRating(dishName, rating) {
  chrome.storage.local.get(['ratings'], (result) => {
    const ratings = result.ratings || {};
    ratings[dishName] = rating;
    chrome.storage.local.set({ ratings: ratings }, () => {
      console.log('Rating updated:', dishName, rating);
      // Update all visible stars with this dish name
      updateVisibleStars(dishName, rating);

      // Sync to cloud storage
      chrome.storage.sync.set({ ratings: ratings }, () => {
        if (chrome.runtime.lastError) {
          console.warn('Sync storage error (likely quota exceeded):', chrome.runtime.lastError);
        }
      });
    });
  });
}

function updateVisibleStars(dishName, rating) {
  const allStarContainers = document.querySelectorAll('.rating-stars');
  allStarContainers.forEach(container => {
    if (container.getAttribute('data-dish') === dishName) {
      const stars = container.querySelectorAll('span');
      stars.forEach((star, idx) => {
        if (idx < rating) {
          star.classList.add('filled');
        } else {
          star.classList.remove('filled');
        }
      });
    }
  });
}

// Listen for storage changes from other frames/tabs/devices
chrome.storage.onChanged.addListener((changes, areaName) => {
  if ((areaName === 'local' || areaName === 'sync') && changes.ratings) {
    const newRatings = changes.ratings.newValue || {};
    // Update all visible stars
    Object.keys(newRatings).forEach(dishName => {
      updateVisibleStars(dishName, newRatings[dishName]);
    });

    // If sync changed, update local storage
    if (areaName === 'sync') {
      chrome.storage.local.get(['ratings'], (result) => {
        const localRatings = result.ratings || {};
        const mergedRatings = { ...localRatings, ...newRatings };
        chrome.storage.local.set({ ratings: mergedRatings });
      });
    }
  }
});

const msObserver = new MutationObserver((mutations) => {
  const gridSelector = '.grid.grid-cols-1.gap-4.md\\:grid-cols-3';
  const recipeSelector = '.rounded-container';
  const detailTitleSelector = '.font-serif.text-2xl.font-strong.leading-3xl';
  let shouldRender = false;

  mutations.forEach((m) => {
    m.addedNodes.forEach((node) => {
      if (!(node instanceof Element)) return;
      // Check if grid, recipe cards, or detail page title were added
      if (node.matches?.(gridSelector) || node.matches?.(recipeSelector) || node.matches?.(detailTitleSelector) ||
        node.querySelectorAll?.(gridSelector).length ||
        node.querySelectorAll?.(recipeSelector).length ||
        node.querySelectorAll?.(detailTitleSelector).length) {
        shouldRender = true;
      }
    });
  });

  if (shouldRender) {
    setTimeout(() => renderRatings(), 300);
  }
});

msObserver.observe(document.documentElement, { childList: true, subtree: true });

// Retry after delays to catch late-loading content
setTimeout(renderRatings, 2000);
setTimeout(renderRatings, 5000);

window.addEventListener('load', renderRatings);
window.addEventListener('DOMContentLoaded', renderRatings);