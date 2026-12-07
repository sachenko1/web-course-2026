const Model = (() => {
  const PAGE_SIZE = 10;
  const TOTAL_POSTS = 100;
  const API_URL = 'https://jsonplaceholder.typicode.com/posts';

  let allPosts = [];
  let currentPage = 1;
  let isLoading = false;
  let hasMore = true;
  let searchQuery = '';

  const getPosts = () => allPosts;
  const getSearchQuery = () => searchQuery;
  const isLoadingNow = () => isLoading;
  const hasMorePages = () => hasMore;

  function setSearchQuery(query) {
    searchQuery = query.trim();
  }

  function getFilteredPosts() {
    if (!searchQuery) return allPosts;
    const q = searchQuery.toLowerCase();
    return allPosts.filter((post) => post.title.toLowerCase().includes(q));
  }

  async function loadPosts() {
    if (isLoading || !hasMore) return { loaded: false };

    isLoading = true;

    try {
      const response = await fetch(`${API_URL}?_page=${currentPage}&_limit=${PAGE_SIZE}`);

      if (!response.ok) {
        throw new Error(`Ошибка HTTP: ${response.status}`);
      }

      const posts = await response.json();

      if (posts.length === 0 || allPosts.length + posts.length >= TOTAL_POSTS) {
        hasMore = false;
      }

      allPosts = [...allPosts, ...posts];
      currentPage++;

      return { loaded: true, posts, allPosts };
    } catch (err) {
      return { loaded: false, error: err };
    } finally {
      isLoading = false;
    }
  }

  return {
    getPosts,
    getSearchQuery,
    isLoadingNow,
    hasMorePages,
    setSearchQuery,
    getFilteredPosts,
    loadPosts,
  };
})();