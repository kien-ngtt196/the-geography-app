export function loadingMarkup(label='Đang tải…') {
  return '<span class="loading-status" role="status"><span class="loading-ring" aria-hidden="true"></span>'+label+'</span>';
}

export function beginLoading(control) {
  const spinner = document.createElement('span');
  spinner.className = 'loading-ring loading-ring-inline';
  spinner.setAttribute('aria-hidden','true');
  control.setAttribute('aria-busy','true');
  control.append(spinner);
  return () => {
    control.removeAttribute('aria-busy');
    spinner.remove();
  };
}

export function watchMedia(root) {
  for (const frame of root.querySelectorAll('.loading-media')) {
    const image = frame.querySelector('img');
    const notice = frame.querySelector('.loading-status');
    if (!image || !notice) continue;
    const finish = loaded => {
      frame.setAttribute('aria-busy','false');
      if (loaded) {
        notice.remove();
        frame.classList.add('media-ready');
      } else notice.textContent = 'Ảnh chưa tải được.';
    };
    if (image.complete) finish(Boolean(image.naturalWidth));
    else {
      frame.setAttribute('aria-busy','true');
      image.addEventListener('load',()=>finish(true),{once:true});
      image.addEventListener('error',()=>finish(false),{once:true});
    }
  }
}
