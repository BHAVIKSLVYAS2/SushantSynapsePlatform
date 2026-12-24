(() => {
  const app = document.body.dataset.uiApp;
  const key = 'curio.academy.lastTool';
  if (app === 'academy') {
    if (new URLSearchParams(location.search).get('mode') === 'tools') return;
    let mode = 'fees';
    try {
      if (localStorage.getItem(key) === 'timetable') mode = 'timetable';
    } catch {
      // Private browsing may block storage.
    }
    const url = new URL(location.href);
    url.searchParams.set('mode', mode);
    location.replace(url);
    return;
  }

  try {
    localStorage.setItem(key, app === 'timetable-lite' ? 'timetable' : 'fees');
  } catch {
    // Both tools remain directly accessible without a saved preference.
  }
})();
