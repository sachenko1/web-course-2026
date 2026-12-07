const Controller = (() => {
  let debounceTimer = null;

  async function initialLoad() {
    View.showLoading(true);
    View.hideError();

    const result = await Model.loadPosts();
    View.showLoading(false);

    if (!result.loaded) {
      if (result.error) {
        View.showError(`Сбой сети: ${result.error.message}. Проверьте подключение.`);
      }
      return;
    }

    View.appendPosts(result.posts);
    View.updateStatusMessages(
      Model.getFilteredPosts().length,
      Model.getPosts().length,
      Model.hasMorePages(),
      !!Model.getSearchQuery()
    );
  }

  async function loadMore() {
    if (Model.isLoadingNow() || !Model.hasMorePages()) return;

    View.showLoading(true);
    View.hideError();

    const result = await Model.loadPosts();
    View.showLoading(false);

    if (!result.loaded) {
      if (result.error) {
        View.showError(`Сбой сети: ${result.error.message}. Проверьте подключение.`);
      }
      return;
    }

    const q = Model.getSearchQuery();
    const filtered = q
      ? result.posts.filter((p) => p.title.toLowerCase().includes(q.toLowerCase()))
      : result.posts;

    View.appendPosts(filtered);
    View.updateStatusMessages(
      Model.getFilteredPosts().length,
      Model.getPosts().length,
      Model.hasMorePages(),
      !!q
    );
  }

  function handleSearch(value) {
    clearTimeout(debounceTimer);
    
    const queryLength = value.trim().length;
    const delayMs = queryLength > 0 && queryLength <= 5 ? 2000 : 300;

    debounceTimer = setTimeout(() => {
      Model.setSearchQuery(value);
      const filtered = Model.getFilteredPosts();
      View.renderPosts(filtered);
      View.updateStatusMessages(
        filtered.length,
        Model.getPosts().length,
        Model.hasMorePages(),
        !!Model.getSearchQuery()
      );
    }, delayMs);
  }

  function handleScroll() {
    if (Model.getSearchQuery()) return;
    if (View.getScrollBottom() <= 200) loadMore();
  }

  function init() {
    View.onSearchInput(handleSearch);
    View.onScroll(handleScroll);
    initialLoad();
  }

  return { init };
})();

Controller.init();