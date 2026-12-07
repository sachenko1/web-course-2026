const View = (() => {
  const postsContainer = document.getElementById('posts-container');
  const searchInput = document.getElementById('search-input');
  const loadingIndicator = document.getElementById('loading-indicator');
  const endMessage = document.getElementById('end-message');
  const emptySearchMessage = document.getElementById('empty-search-message');
  const errorBanner = document.getElementById('error-banner');
  const errorText = document.getElementById('error-text');

  function createPostElement(post) {
    const card = document.createElement('article');
    card.className = 'post-card';

    const meta = document.createElement('div');
    meta.className = 'post-meta';

    const authorBadge = document.createElement('span');
    authorBadge.className = 'meta-badge badge-author';
    authorBadge.textContent = `Автор #${post.userId}`;

    const idBadge = document.createElement('span');
    idBadge.className = 'meta-badge badge-id';
    idBadge.textContent = `#${post.id}`;

    meta.appendChild(authorBadge);
    meta.appendChild(idBadge);

    const title = document.createElement('h2');
    title.className = 'post-title';
    title.textContent = post.title;

    const body = document.createElement('p');
    body.className = 'post-body';
    body.textContent = post.body;

    card.appendChild(meta);
    card.appendChild(title);
    card.appendChild(body);

    return card;
  }

  function renderPosts(posts) {
    postsContainer.innerHTML = '';
    const fragment = document.createDocumentFragment();
    posts.forEach((post) => fragment.appendChild(createPostElement(post)));
    postsContainer.appendChild(fragment);
  }

  function appendPosts(posts) {
    const fragment = document.createDocumentFragment();
    posts.forEach((post) => fragment.appendChild(createPostElement(post)));
    postsContainer.appendChild(fragment);
  }

  function updateStatusMessages(visibleCount, totalCount, hasMore, hasSearch) {
    if (visibleCount === 0 && totalCount > 0 && hasSearch) {
      emptySearchMessage.classList.remove('hidden');
    } else {
      emptySearchMessage.classList.add('hidden');
    }

    if (!hasMore && !hasSearch) {
      endMessage.classList.remove('hidden');
    } else {
      endMessage.classList.add('hidden');
    }
  }

  function showLoading(show) {
    loadingIndicator.classList.toggle('hidden', !show);
  }

  function showError(message) {
    errorText.textContent = message;
    errorBanner.classList.remove('hidden');
  }

  function hideError() {
    errorBanner.classList.add('hidden');
  }

  function onSearchInput(callback) {
    searchInput.addEventListener('input', (e) => callback(e.target.value));
  }

  function onScroll(callback) {
    window.addEventListener('scroll', callback);
  }

  function getScrollBottom() {
    return document.documentElement.scrollHeight - (window.innerHeight + window.scrollY);
  }

  return {
    renderPosts,
    appendPosts,
    updateStatusMessages,
    showLoading,
    showError,
    hideError,
    onSearchInput,
    onScroll,
    getScrollBottom,
  };
})();