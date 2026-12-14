// Le avisa al buscador que la extensión está instalada (solo en la página del buscador).
document.documentElement.dataset.movieExt = chrome.runtime.getManifest().version;
