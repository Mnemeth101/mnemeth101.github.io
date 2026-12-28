(() => {
  const browser = document.querySelector('.folder-browser');
  const shelf = browser.querySelector('.folder-shelf');
  const folders = Array.from(shelf.querySelectorAll('button'), (button) => ({
    button,
    panel: document.getElementById(button.getAttribute('aria-controls')),
  }));
  let activeFolder = null;
  let pinned = false;

  function showFolder(folder, keepOpen = false) {
    if (activeFolder !== folder) {
      if (activeFolder) {
        activeFolder.button.setAttribute('aria-expanded', 'false');
        activeFolder.panel.hidden = true;
      }
      if (folder) {
        folder.button.setAttribute('aria-expanded', 'true');
        folder.panel.hidden = false;
      }
      activeFolder = folder;
    }
    pinned = keepOpen;
  }

  for (const folder of folders) {
    folder.panel.hidden = true;

    folder.button.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'mouse' && !pinned && !activeFolder?.panel.contains(document.activeElement)) {
        showFolder(folder);
      }
    });

    folder.button.addEventListener('click', (event) => {
      if (activeFolder === folder && pinned) {
        showFolder(null);
        return;
      }

      showFolder(folder, true);
      if (event.detail === 0) folder.panel.focus();
    });

    const shortcut = document.querySelector(`.section-nav a[href="#${folder.panel.id}"]`);
    shortcut?.addEventListener('click', () => showFolder(folder, true));
  }

  shelf.hidden = false;

  browser.addEventListener('pointerleave', (event) => {
    if (event.pointerType === 'mouse' && !pinned && !activeFolder?.panel.contains(document.activeElement)) {
      showFolder(null);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !activeFolder) return;

    if (activeFolder.panel.contains(document.activeElement)) activeFolder.button.focus();
    showFolder(null);
  });

  function showLinkedFolder() {
    const folder = folders.find(({ panel }) => `#${panel.id}` === window.location.hash);
    if (!folder || activeFolder === folder) return;

    showFolder(folder, true);
    folder.panel.scrollIntoView();
  }

  window.addEventListener('hashchange', showLinkedFolder);
  showLinkedFolder();
})();
