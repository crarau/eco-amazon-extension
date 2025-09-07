console.log('[Eco Extension] Content script loaded');

let alternativesContainer = null;
let currentProductTitle = null;

function extractProductInfo() {
  console.log('[Eco Extension] Extracting product info...');
  
  const productTitle = document.querySelector('#productTitle')?.textContent?.trim() ||
                       document.querySelector('h1.a-size-large')?.textContent?.trim() ||
                       document.querySelector('[data-hook="product-link"]')?.textContent?.trim();
  
  const price = document.querySelector('.a-price-whole')?.textContent?.trim() ||
                document.querySelector('.a-price')?.textContent?.trim();
  
  const category = document.querySelector('#wayfinding-breadcrumbs_feature_div')?.textContent?.trim() ||
                   document.querySelector('.a-breadcrumb')?.textContent?.trim();

  const productInfo = {
    title: productTitle,
    price: price,
    category: category,
    url: window.location.href
  };
  
  console.log('[Eco Extension] Product info extracted:', productInfo);
  return productInfo;
}

function createAlternativesUI() {
  const existingContainer = document.getElementById('eco-alternatives-container');
  if (existingContainer) {
    existingContainer.remove();
  }

  const container = document.createElement('div');
  container.id = 'eco-alternatives-container';
  container.className = 'eco-alternatives-container';
  
  container.innerHTML = `
    <div class="eco-header">
      <span class="eco-icon">🌱</span>
      <h3>Eco-Friendly Alternatives</h3>
      <button class="eco-close" id="eco-close-btn">×</button>
    </div>
    <div class="eco-content" id="eco-content">
      <div class="eco-loading">
        <div class="eco-spinner"></div>
        <p>Finding eco-friendly alternatives...</p>
      </div>
    </div>
    <button class="eco-find-btn" id="eco-find-btn" style="display:none;">
      Find More Alternatives
    </button>
  `;

  // Try multiple locations to insert the container
  let inserted = false;
  
  // Try to insert near the product title first (most visible)
  const productTitle = document.getElementById('productTitle');
  if (productTitle && productTitle.parentElement) {
    productTitle.parentElement.insertAdjacentElement('afterend', container);
    inserted = true;
    console.log('[Eco Extension] Container inserted after product title');
  }
  
  if (!inserted) {
    const rightCol = document.getElementById('rightCol') || 
                     document.getElementById('desktop_buybox') ||
                     document.querySelector('.a-fixed-right-grid-col');
    
    if (rightCol) {
      rightCol.insertBefore(container, rightCol.firstChild);
      inserted = true;
      console.log('[Eco Extension] Container inserted in right column');
    }
  }
  
  if (!inserted) {
    const mainContent = document.getElementById('dp-container') || 
                       document.getElementById('ppd') ||
                       document.querySelector('[role="main"]');
    if (mainContent) {
      mainContent.insertBefore(container, mainContent.firstChild);
      inserted = true;
      console.log('[Eco Extension] Container inserted in main content');
    }
  }
  
  if (!inserted) {
    // Fallback: insert at the beginning of body
    document.body.insertBefore(container, document.body.firstChild);
    console.log('[Eco Extension] Container inserted at body start');
  }

  document.getElementById('eco-close-btn').addEventListener('click', () => {
    container.style.display = 'none';
  });

  document.getElementById('eco-find-btn').addEventListener('click', () => {
    findAlternatives();
  });

  return container;
}

function displayAlternatives(alternatives) {
  const contentDiv = document.getElementById('eco-content');
  const findBtn = document.getElementById('eco-find-btn');
  const container = document.getElementById('eco-alternatives-container');
  
  if (!contentDiv) {
    console.error('[Eco Extension] Content div not found!');
    return;
  }

  if (!alternatives || alternatives.length === 0) {
    contentDiv.innerHTML = `
      <div class="eco-no-results">
        <p>No eco-friendly alternatives found for this product.</p>
        <p class="eco-tip">Try searching for different product categories!</p>
      </div>
    `;
    findBtn.style.display = 'block';
    return;
  }

  console.log('[Eco Extension] Rendering alternatives in UI:');
  alternatives.forEach((alt, index) => {
    console.log(`Alternative ${index + 1}:`, alt);
  });

  let alternativesHTML = '<div class="eco-alternatives-list">';
  
  alternatives.forEach((alt, index) => {
    // Process the link - if it's just a store name, try to make it a searchable URL
    let linkHref = alt.link || '#';
    let linkText = 'View Product →';
    
    if (alt.link) {
      if (alt.link.startsWith('http')) {
        linkHref = alt.link;
        linkText = `Shop at ${new URL(alt.link).hostname.replace('www.', '')} →`;
      } else if (alt.link.toLowerCase().includes('target')) {
        linkHref = 'https://www.target.com';
        linkText = 'Find at Target →';
      } else if (alt.link.toLowerCase().includes('whole foods')) {
        linkHref = 'https://www.wholefoodsmarket.com';
        linkText = 'Find at Whole Foods →';
      } else if (alt.link.toLowerCase().includes('walmart')) {
        linkHref = 'https://www.walmart.com';
        linkText = 'Find at Walmart →';
      } else {
        // For other store names, create a Google search
        linkHref = `https://www.google.com/search?q=${encodeURIComponent(alt.name + ' ' + alt.link)}`;
        linkText = `Search for this at ${alt.link} →`;
      }
    }
    
    alternativesHTML += `
      <div class="eco-alternative-item">
        <div class="eco-alternative-header">
          <h4>${alt.name}</h4>
          ${alt.price ? `<span class="eco-price">${alt.price}</span>` : ''}
        </div>
        <p class="eco-description">${alt.description}</p>
        <div class="eco-benefits">
          ${alt.benefits && alt.benefits.map ? alt.benefits.map(benefit => `
            <span class="eco-benefit-tag">✓ ${benefit}</span>
          `).join('') : ''}
        </div>
        <div style="margin-top: 10px;">
          <a href="${linkHref}" target="_blank" class="eco-link" style="display: inline-block; background: #059669; color: white; padding: 8px 16px; border-radius: 6px; text-decoration: none; font-weight: 600;">
            ${linkText}
          </a>
          ${alt.name ? `
            <a href="https://www.google.com/search?q=${encodeURIComponent(alt.name + ' eco friendly buy')}" target="_blank" class="eco-link" style="display: inline-block; margin-left: 10px; color: #667eea; text-decoration: underline;">
              Google Search
            </a>
          ` : ''}
        </div>
      </div>
    `;
  });
  
  alternativesHTML += '</div>';
  contentDiv.innerHTML = alternativesHTML;
  findBtn.style.display = 'block';
  
  // Ensure container is visible
  if (container) {
    container.style.display = 'block';
    container.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    console.log('[Eco Extension] Container made visible and scrolled into view');
  }
}

function displayError(error) {
  const contentDiv = document.getElementById('eco-content');
  if (!contentDiv) return;
  
  contentDiv.innerHTML = `
    <div class="eco-error">
      <p>Unable to fetch alternatives at this time.</p>
      <p class="eco-error-details">${error}</p>
      <button class="eco-retry-btn" onclick="findAlternatives()">Retry</button>
    </div>
  `;
}

async function findAlternatives() {
  console.log('[Eco Extension] findAlternatives() called');
  const productInfo = extractProductInfo();
  
  if (!productInfo.title) {
    console.error('[Eco Extension] No product title found, aborting');
    displayError('Could not find product information on this page');
    return;
  }

  console.log('[Eco Extension] Creating/showing UI container');
  if (!alternativesContainer) {
    alternativesContainer = createAlternativesUI();
  } else {
    alternativesContainer.style.display = 'block';
    const contentDiv = document.getElementById('eco-content');
    contentDiv.innerHTML = `
      <div class="eco-loading">
        <div class="eco-spinner"></div>
        <p>Finding eco-friendly alternatives...</p>
      </div>
    `;
  }

  try {
    console.log('[Eco Extension] Sending message to background script:', {
      action: 'findAlternatives',
      productInfo: productInfo
    });
    
    const response = await chrome.runtime.sendMessage({
      action: 'findAlternatives',
      productInfo: productInfo
    });

    console.log('[Eco Extension] Response received:', response);
    
    if (response && response.success) {
      console.log('[Eco Extension] Displaying alternatives:', response.alternatives);
      displayAlternatives(response.alternatives);
    } else {
      console.error('[Eco Extension] Error in response:', response?.error);
      displayError(response?.error || 'Failed to find alternatives');
    }
  } catch (error) {
    console.error('[Eco Extension] Error finding alternatives:', error);
    displayError('Extension error: ' + error.message);
  }
}

function addFloatingButton() {
  const existingBtn = document.getElementById('eco-floating-btn');
  if (existingBtn) return;

  const floatingBtn = document.createElement('button');
  floatingBtn.id = 'eco-floating-btn';
  floatingBtn.className = 'eco-floating-btn';
  floatingBtn.innerHTML = '🌱 Find Eco Alternatives';
  floatingBtn.addEventListener('click', findAlternatives);
  
  document.body.appendChild(floatingBtn);
}

function initializeExtension() {
  console.log('[Eco Extension] Initializing... URL:', window.location.href);
  
  if (window.location.hostname.includes('amazon.')) {
    console.log('[Eco Extension] Amazon domain detected');
    
    const isProductPage = window.location.pathname.includes('/dp/') || 
                         window.location.pathname.includes('/gp/product/') ||
                         document.getElementById('productTitle');
    
    console.log('[Eco Extension] Is product page?', isProductPage);
    console.log('[Eco Extension] Page path:', window.location.pathname);
    console.log('[Eco Extension] Product title element exists?', !!document.getElementById('productTitle'));
    
    if (isProductPage) {
      console.log('[Eco Extension] Product page detected, waiting 1.5s for page to load...');
      setTimeout(() => {
        console.log('[Eco Extension] Adding floating button and finding alternatives');
        addFloatingButton();
        findAlternatives();
      }, 1500);
    } else {
      console.log('[Eco Extension] Not a product page, skipping initialization');
    }
  } else {
    console.log('[Eco Extension] Not an Amazon domain, skipping');
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeExtension);
} else {
  initializeExtension();
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('[Eco Extension] Message received in content script:', request);
  
  if (request.action === 'triggerCheck') {
    console.log('[Eco Extension] Trigger check requested from popup');
    findAlternatives();
    sendResponse({ success: true });
    return true;
  }
});

let lastUrl = location.href;
new MutationObserver(() => {
  const url = location.href;
  if (url !== lastUrl) {
    lastUrl = url;
    setTimeout(initializeExtension, 1000);
  }
}).observe(document, {subtree: true, childList: true});